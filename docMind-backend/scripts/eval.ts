import dns from "node:dns";
dns.setServers(["1.1.1.1", "1.0.0.1"]);
import "dotenv/config";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { DB_NAME } from "../src/constants.js";
import { Document } from "../src/models/document.model.js";
import { answerQuestion } from "../src/services/qa.service.js";
import { retrieveRelevantChunks } from "../src/services/retrieval.service.js";

interface EvalQuestion {
  question: string;
  answerable: boolean;
  expectedPages?: number[];
  expectedEvidence?: string[];
  expectedKeywords?: string[];
}

interface EvalRow {
  question: string;
  answerable: boolean;
  systemAnswerable?: boolean;
  bestScore?: number;
  answer?: string;
  retrievalHit?: boolean;
  keywordsOk?: boolean;
  pass?: boolean;
  ms?: number;
  error?: string;
}

const EVAL_DELAY_MS = 4000;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const percent = (part: number, total: number) =>
  total === 0 ? "n/a" : `${((part / total) * 100).toFixed(1)}%`;

const main = async () => {
  const args = process.argv.slice(2);
  const retrievalOnly = args.includes("--retrieval-only");
  const positional = args.filter((arg) => !arg.startsWith("--"));
  const documentId = positional[0];
  const questionsFile = positional[1] || "eval/questions.json";

  if (!documentId) {
    console.error(
      "Usage: npm run eval -- <documentId> [questionsFile] [--retrieval-only]"
    );
    process.exit(1);
  }

  const questions: EvalQuestion[] = JSON.parse(
    fs.readFileSync(path.resolve(questionsFile), "utf-8")
  );

  await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);

  const document = await Document.findById(documentId);
  if (!document || document.status !== "ready") {
    console.error("Document not found or not ready.");
    await mongoose.disconnect();
    process.exit(1);
  }

  const ownerId = String(document.owner);

  console.log(
    `Running ${questions.length} questions on "${document.originalName}"` +
      (retrievalOnly ? " (retrieval only, no AI answers)" : "") +
      "\n"
  );

  const rows: EvalRow[] = [];

  for (const q of questions) {
    const row: EvalRow = { question: q.question, answerable: q.answerable };

    try {
      // Retrieval diagnostics for unanswerable questions (only when DEBUG_RETRIEVAL=true)
      if (!q.answerable && process.env.DEBUG_RETRIEVAL === "true") {
        const diagnosticChunks = await retrieveRelevantChunks(
          q.question,
          documentId,
          ownerId
        );

        console.log("\n--- RETRIEVAL DIAGNOSTICS ---");
        console.log("Question:", q.question);

        diagnosticChunks.forEach((chunk, index) => {
          console.log(`\nChunk ${index + 1}`);
          console.log("Page:", chunk.pageNumber);
          console.log("Chunk index:", chunk.chunkIndex);
          console.log("Similarity:", chunk.score.toFixed(3));
          console.log("Text:", chunk.text);
        });

        console.log("\n--- END DIAGNOSTICS ---\n");
      }
      const started = Date.now();

      const result = await answerQuestion(q.question, documentId, ownerId, {
        skipGeneration: retrievalOnly,
      });

      row.ms = Date.now() - started;

      row.systemAnswerable = result.answerable;
      row.bestScore = result.bestScore;
      row.answer = result.answer;

      if (q.answerable) {
        if (q.expectedEvidence && q.expectedEvidence.length > 0) {
          // Evidence-based hit: were the answer phrases in the top-K chunks?
          const topChunks = await retrieveRelevantChunks(
            q.question,
            documentId,
            ownerId
          );
          const normalize = (s: string) => s.replace(/\s+/g, " ").toLowerCase();
          const retrievedText = normalize(topChunks.map((c) => c.text).join(" "));

          row.retrievalHit = q.expectedEvidence.every((phrase) =>
            retrievedText.includes(normalize(phrase))
          );
        } else if (q.expectedPages && q.expectedPages.length > 0) {
          row.retrievalHit = result.retrievedPages.some((page) =>
            q.expectedPages!.includes(page)
          );
        }

        if (!retrievalOnly && q.expectedKeywords && q.expectedKeywords.length > 0) {
          const answerText = result.answer.toLowerCase();
          row.keywordsOk = q.expectedKeywords.every((keyword) =>
            answerText.includes(keyword.toLowerCase())
          );
        }

        row.pass =
          result.answerable &&
          row.retrievalHit !== false &&
          row.keywordsOk !== false;
      } else {
        row.pass = !result.answerable;
      }
    } catch (error) {
      row.error = error instanceof Error ? error.message : String(error);
    }

    console.log(
      `${row.error ? "ERROR" : row.pass ? "PASS " : "FAIL "} ` +
        `[score ${row.bestScore ?? "-"}] ${q.question}` +
        (row.error ? `\n        ${row.error}` : "")
    );

    rows.push(row);
    await sleep(EVAL_DELAY_MS);
  }

  const valid = rows.filter((row) => !row.error);
  const answerableRows = valid.filter((row) => row.answerable);
  const unanswerableRows = valid.filter((row) => !row.answerable);

  const withRetrieval = answerableRows.filter(
    (r) => r.retrievalHit !== undefined
  );
  const retrievalHits = withRetrieval.filter((r) => r.retrievalHit).length;

  const falseRefusals = answerableRows.filter(
    (r) => !r.systemAnswerable
  ).length;

  const withKeywords = answerableRows.filter(
    (r) => r.keywordsOk !== undefined
  );
  const keywordHits = withKeywords.filter((r) => r.keywordsOk).length;

  const correctAbstentions = unanswerableRows.filter(
    (r) => !r.systemAnswerable
  ).length;

  const answerablePasses = answerableRows.filter((r) => r.pass).length;

  console.log("\n========== RESULTS ==========");
  console.log(
    `Questions run:             ${valid.length} (errors: ${rows.length - valid.length})`
  );
  console.log(`Retrieval hit rate:        ${percent(retrievalHits, withRetrieval.length)}`);

  if (!retrievalOnly) {
    console.log(
      `Answer keyword accuracy:   ${percent(keywordHits, withKeywords.length)}`
    );
  }

  console.log(
    `False refusal rate:        ${percent(falseRefusals, answerableRows.length)}`
  );
  console.log(
    `Correct abstention rate:   ${percent(correctAbstentions, unanswerableRows.length)}`
  );
  console.log(
    `Answerable questions passed: ${answerablePasses}/${answerableRows.length}`
  );

  // Latency statistics
  const times = valid
    .map((r) => r.ms)
    .filter((ms): ms is number => ms !== undefined)
    .sort((a, b) => a - b);

  if (times.length > 0) {
    const median = times[Math.floor(times.length / 2)];

    const p95 =
      times[
        Math.min(
          times.length - 1,
          Math.ceil(times.length * 0.95) - 1
        )
      ];

    console.log("\n--- LATENCY ---");
    console.log(`Median response time: ${median} ms`);
    console.log(`P95 response time:    ${p95} ms`);
  }

  const answerableScores = answerableRows.map((r) => r.bestScore ?? 0);
  const unanswerableScores = unanswerableRows.map((r) => r.bestScore ?? 0);

  if (answerableScores.length > 0 && unanswerableScores.length > 0) {
    const lowestAnswerable = Math.min(...answerableScores);
    const highestUnanswerable = Math.max(...unanswerableScores);

    console.log("\n--- Cutoff tuning (MIN_SIMILARITY) ---");
    console.log(
      `Lowest score among answerable questions:     ${lowestAnswerable}`
    );
    console.log(
      `Highest score among unanswerable questions:  ${highestUnanswerable}`
    );

    console.log(
      lowestAnswerable > highestUnanswerable
        ? `A cutoff between ${highestUnanswerable} and ${lowestAnswerable} separates them cleanly.`
        : "The score ranges overlap. No single cutoff is perfect, so choose the trade-off you prefer."
    );
  }

  fs.mkdirSync("eval", { recursive: true });
  fs.writeFileSync("eval/results.json", JSON.stringify(rows, null, 2));

  console.log("\nSaved details to eval/results.json");

  await mongoose.disconnect();
};

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});