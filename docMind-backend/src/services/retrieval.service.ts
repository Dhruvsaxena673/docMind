import { Chunk } from "../models/chunk.model";
import { embedQuery } from "./embedding.service";
import { TOP_K } from "../constants";

export interface RetrievedChunk {
  text: string;
  pageNumber: number;
  chunkIndex: number;
  score: number;
}

export const cosineSimilarity = (a: number[], b: number[]): number => {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

export const retrieveRelevantChunks = async (
  question: string,
  documentId: string,
  ownerId: string
): Promise<RetrievedChunk[]> => {
  const queryVector = await embedQuery(question);

  const chunks = await Chunk.find({ document: documentId, owner: ownerId })
    .select("+embedding")
    .lean();

  return chunks
    .map((chunk) => ({
      text: chunk.text,
      pageNumber: chunk.pageNumber,
      chunkIndex: chunk.chunkIndex,
      score: cosineSimilarity(queryVector, chunk.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);
};