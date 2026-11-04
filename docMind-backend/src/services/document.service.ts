import fs from "fs";
import pdfParse from "pdf-parse";
import { Document } from "../models/document.model.js";
import { Chunk } from "../models/chunk.model.js";
import { chunkPages } from "./chunking.service.js";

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

    // 1. Find document belonging to this user

    // 2. Update status to processing

    // 3. Extract text from PDF

    // 4. Generate chunks

    // 5. Save chunks in MongoDB

    // 6. Update status to ready

export const processDocument = async (
  documentId: string,
  filePath: string
): Promise<void> => {
  try {
    await Document.findByIdAndUpdate(documentId, { status: "processing" });

    const pages = await extractPages(filePath);
    const chunks = chunkPages(pages);

    if (chunks.length === 0) {
      throw new Error(
        "No readable text found. The PDF may be a scanned image."
      );
    }

    const document = await Document.findById(documentId);
    if (!document) return;

    await Chunk.insertMany(
      chunks.map((chunk) => ({
        ...chunk,
        document: document._id,
        owner: document.owner,
      }))
    );

    await Document.findByIdAndUpdate(documentId, {
      status: "ready",
      pageCount: pages.length,
      chunkCount: chunks.length,
    });
  } catch (error) {
    // Update document status to failed
    await Document.findByIdAndUpdate(documentId, {
      status: "failed",
      errorMessage:
        error instanceof Error ? error.message : "Processing failed",
    });
  } finally {
    await fs.promises.unlink(filePath).catch(() => {});
  }
};