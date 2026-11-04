import { CHUNK_SIZE, CHUNK_OVERLAP } from "../constants.js";

export interface TextChunk {
  pageNumber: number;
  chunkIndex: number;
  text: string;
}

export const chunkPages = (pages: string[]): TextChunk[] => {
  const chunks: TextChunk[] = [];
  let chunkIndex = 0;

  pages.forEach((rawText, pageIdx) => {
    const text = rawText.replace(/\s+/g, " ").trim();
    if (!text) return;

    let start = 0;
    while (start < text.length) {
      const end = Math.min(start + CHUNK_SIZE, text.length);

      chunks.push({
        pageNumber: pageIdx + 1,
        chunkIndex: chunkIndex++,
        text: text.slice(start, end),
      });

      if (end === text.length) break;
      start = end - CHUNK_OVERLAP;
    }
  });

  return chunks;
};