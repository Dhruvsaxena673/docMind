import { getGeminiClient } from "./gemini.client.js";
import { EMBEDDING_DIMENSIONS, EMBED_BATCH_SIZE } from "../constants.js";

type EmbedTask = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const embedBatch = async (
  texts: string[],
  taskType: EmbedTask
): Promise<number[][]> => {
  let lastError: unknown;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await getGeminiClient().models.embedContent({
        model: process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001",
        contents: texts,
        config: { taskType, outputDimensionality: EMBEDDING_DIMENSIONS },
      });

      const embeddings = response.embeddings ?? [];
      if (embeddings.length !== texts.length) {
        throw new Error("Embedding count did not match text count");
      }
      return embeddings.map((e) => e.values ?? []);
    } catch (error) {
      lastError = error;
      if (attempt < 3) await sleep(attempt * 2000);
    }
  }

  throw lastError;
};

export const embedTexts = async (
  texts: string[],
  taskType: EmbedTask
): Promise<number[][]> => {
  const vectors: number[][] = [];

  for (let i = 0; i < texts.length; i += EMBED_BATCH_SIZE) {
    const batch = texts.slice(i, i + EMBED_BATCH_SIZE);
    const batchVectors = await embedBatch(batch, taskType);
    vectors.push(...batchVectors);
  }

  return vectors;
};

export const embedQuery = async (question: string): Promise<number[]> => {
  const [vector] = await embedTexts([question], "RETRIEVAL_QUERY");
  return vector;
};