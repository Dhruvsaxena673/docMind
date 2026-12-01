import fs from "fs";
import pdfParse from "pdf-parse";
import { DocumentModel } from "../models/document.model";
import { Chunk } from "../models/chunk.model";
import { chunkPages } from "./chunking.service";
import { embedTexts } from "./embedding.service";

interface PdfPageData {
  getTextContent: () => Promise<{ items: { str: string }[] }>;
}

const extractPages = async (filePath: string): Promise<string[]> => {
  const buffer = await fs.promises.readFile(filePath);
  const pages: string[] = [];

  await pdfParse(buffer, {
    pagerender: async (pageData: PdfPageData) => {
      const content = await pageData.getTextContent();
      const text = content.items.map((item) => item.str).join(" ");
      pages.push(text);
      return text;
    },
  });

  return pages;
};

export const processDocument = async (
  documentId: string,
  filePath: string
): Promise<void> => {
  try {
    await DocumentModel.findByIdAndUpdate(documentId, { status: "processing" });

    const pages = await extractPages(filePath);
    const chunks = chunkPages(pages);

    if (chunks.length === 0) {
      throw new Error(
        "No readable text found. The PDF may be a scanned image."
      );
    }

    const vectors = await embedTexts(
      chunks.map((chunk) => chunk.text),
      "RETRIEVAL_DOCUMENT"
    );

    const document = await DocumentModel.findById(documentId);
    if (!document) return;

    await Chunk.insertMany(
      chunks.map((chunk, i) => ({
        ...chunk,
        embedding: vectors[i],
        document: document._id,
        owner: document.owner,
      }))
    );

    await DocumentModel.findByIdAndUpdate(documentId, {
      status: "ready",
      pageCount: pages.length,
      chunkCount: chunks.length,
    });
  } catch (error) {
    await DocumentModel.findByIdAndUpdate(documentId, {
      status: "failed",
      errorMessage:
        error instanceof Error ? error.message : "Processing failed",
    });
  } finally {
    await fs.promises.unlink(filePath).catch(() => {});
  }
};