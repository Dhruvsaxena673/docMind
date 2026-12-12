/**
 * Measures end-to-end latency of the question endpoint on a running server.
 *
 * Usage (PowerShell):
 *   $env:API_URL="https://askdocmind.vercel.app"
 *   $env:EMAIL="you@example.com"
 *   $env:PASSWORD="your-password"
 *   npm run latency -- <documentId> [questionsFile] [--delay=7000]
 *
 * Notes:
 * - Only the time of each ask request is measured. The pause between
 *   questions is NOT counted.
 * - The server limits asking to 10 per minute per user, so the default
 *   pause is 7000 ms.
 * - The first request (/api/health) is measured separately as the
 *   "cold start" and is not part of the statistics.
 */
import fs from "fs";
import path from "path";

interface Question {
  question: string;
  answerable?: boolean;
}

interface Sample {
  question: string;
  ms: number;
  status: number;
  answerable?: boolean;
  answer?: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const median = (sorted: number[]) => sorted[Math.floor(sorted.length / 2)];
const p95 = (sorted: number[]) =>
  sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1)];

const describe = (label: string, values: number[]) => {
  if (values.length === 0) {
    console.log(`${label}: no samples`);
    return;
  }
  const sorted = [...values].sort((a, b) => a - b);
  console.log(
    `${label} (n=${sorted.length}): median ${median(sorted)} ms | P95 ${p95(sorted)} ms | min ${sorted[0]} ms | max ${sorted[sorted.length - 1]} ms`
  );
};

const main = async () => {
  const args = process.argv.slice(2);
  const delayArg = args.find((a) => a.startsWith("--delay="));
  const delayMs = delayArg ? Number(delayArg.split("=")[1]) : 7000;
  const positional = args.filter((a) => !a.startsWith("--"));
  const documentId = positional[0];
  const questionsFile = positional[1] || "eval/pdf2_questions.json";

  const apiUrl = (process.env.API_URL ?? "").replace(/\/$/, "");
  const email = process.env.EMAIL;
  const password = process.env.PASSWORD;

  if (!documentId || !apiUrl || !email || !password) {
    console.error(
      "Usage: set API_URL, EMAIL and PASSWORD, then run: npm run latency -- <documentId> [questionsFile] [--delay=7000]"
    );
    process.exit(1);
  }

  const questions: Question[] = JSON.parse(
    fs.readFileSync(path.resolve(questionsFile), "utf-8")
  );

  console.log(`Target: ${apiUrl}`);

  // 1. Cold start (server may be asleep on free hosting)
  let started = Date.now();
  const health = await fetch(`${apiUrl}/api/health`);
  const coldStartMs = Date.now() - started;
  console.log(`Health check: HTTP ${health.status} in ${coldStartMs} ms (cold start, not counted)`);

  // 2. Log in
  const loginRes = await fetch(`${apiUrl}/api/v1/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!loginRes.ok) {
    console.error(`Login failed: HTTP ${loginRes.status}`);
    process.exit(1);
  }
  const loginJson = (await loginRes.json()) as { data?: { accessToken?: string } };
  const token = loginJson.data?.accessToken;
  if (!token) {
    console.error("Login response had no accessToken.");
    process.exit(1);
  }
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // 3. Check the document is ready
  const docRes = await fetch(`${apiUrl}/api/v1/documents/${documentId}`, { headers });
  const docJson = (await docRes.json()) as { data?: { status?: string; originalName?: string } };
  if (!docRes.ok || docJson.data?.status !== "ready") {
    console.error(`Document not ready (HTTP ${docRes.status}, status: ${docJson.data?.status}).`);
    process.exit(1);
  }
  console.log(`Document: ${docJson.data?.originalName}`);
  console.log(`Running ${questions.length} questions, ${delayMs} ms apart...\n`);

  // 4. Time each ask request
  const samples: Sample[] = [];
  for (const [i, q] of questions.entries()) {
    started = Date.now();
    const res = await fetch(`${apiUrl}/api/v1/documents/${documentId}/ask`, {
      method: "POST",
      headers,
      body: JSON.stringify({ question: q.question }),
    });
    const ms = Date.now() - started;
    const json = (await res.json().catch(() => ({}))) as { data?: { answerable?: boolean; answer?: string } };

    samples.push({
      question: q.question,
      ms,
      status: res.status,
      answerable: json.data?.answerable,
      answer: json.data?.answer,
    });
    console.log(`${String(i + 1).padStart(2)}. HTTP ${res.status} ${String(ms).padStart(5)} ms  ${q.question}`);

    if (i < questions.length - 1) await sleep(delayMs);
  }

  // 5. Report
  const ok = samples.filter((s) => s.status === 200);
  const failed = samples.length - ok.length;

  console.log("\n========== LATENCY ==========");
  console.log(`Successful requests: ${ok.length}/${samples.length}${failed ? ` (${failed} failed, excluded)` : ""}`);
  describe("All questions       ", ok.map((s) => s.ms));
  describe("Answered by model   ", ok.filter((s) => s.answerable === true).map((s) => s.ms));
  describe("Not found (abstain) ", ok.filter((s) => s.answerable === false).map((s) => s.ms));
  console.log(`Cold start (health check): ${coldStartMs} ms`);
  console.log("\nWith fewer than about 20 samples, P95 is close to the maximum. Report the sample size.");

  fs.mkdirSync("eval", { recursive: true });
  fs.writeFileSync(
    "eval/latency-results.json",
    JSON.stringify({ apiUrl, coldStartMs, delayMs, samples }, null, 2)
  );
  console.log("Saved details to eval/latency-results.json");
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});