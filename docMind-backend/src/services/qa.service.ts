import { retrieveRelevantChunks, RetrievedChunk } from "./retrieval.service.js";
import { generateAnswer, NOT_FOUND_TOKEN } from "./generation.service.js";
import { MIN_SIMILARITY } from "../constants.js";

export const NOT_FOUND_MESSAGE =
  "I couldn't find the answer to this in the document.";

export interface AnswerSource {
  citation: number;
  pageNumber: number;
  text: string;
  score: number;
}

export interface QAResult {
  answerable: boolean;
  answer: string;
  sources: AnswerSource[];
  bestScore: number;
  retrievedPages: number[];
}

interface AnswerOptions {
  skipGeneration?: boolean;
}

const toSources = (chunks: RetrievedChunk[]): AnswerSource[] =>
  chunks.map((chunk, i) => ({
    citation: i + 1,
    pageNumber: chunk.pageNumber,
    text: chunk.text,
    score: Number(chunk.score.toFixed(3)),
  }));

export const answerQuestion = async (
  question: string,
  documentId: string,
  ownerId: string,
  options: AnswerOptions = {}
): Promise<QAResult> => {
  const retrieved = await retrieveRelevantChunks(question, documentId, ownerId);

  const bestScore = Number((retrieved[0]?.score ?? 0).toFixed(3));
  const retrievedPages = retrieved.map((chunk) => chunk.pageNumber);
  const relevant = retrieved.filter((chunk) => chunk.score >= MIN_SIMILARITY);

  const notFound: QAResult = {
    answerable: false,
    answer: NOT_FOUND_MESSAGE,
    sources: [],
    bestScore,
    retrievedPages,
  };

  if (relevant.length === 0) return notFound;

  if (options.skipGeneration) {
    return {
      answerable: true,
      answer: "",
      sources: toSources(relevant),
      bestScore,
      retrievedPages,
    };
  }

  if (process.env.DEBUG_RETRIEVAL === "true") {
    console.log(`[DEBUG] chunks sent to Gemini: ${relevant.length}`);
    relevant.forEach((c) => console.log(`[DEBUG]   sent: chunk=${c.chunkIndex} score=${c.score.toFixed(3)}`));
  }

  const answer = await generateAnswer(question, relevant);
  if (process.env.DEBUG_RETRIEVAL === "true") {
    console.log("[DEBUG] Gemini raw answer:", answer);
  }
  if (answer.startsWith(NOT_FOUND_TOKEN)) return notFound;

  return {
    answerable: true,
    answer,
    sources: toSources(relevant),
    bestScore,
    retrievedPages,
  };
};