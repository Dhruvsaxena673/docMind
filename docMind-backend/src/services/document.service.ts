import fs from "fs";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { Document } from "../models/document.model.js";
import { Chunk } from "../models/chunk.model.js";
import { chunkPages } from "./chunking.service.js";
import { embedTexts } from "./embedding.service.js";
import { MAX_PDF_PAGES } from "../constants.js";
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
    await Document.findByIdAndUpdate(documentId, { status: "processing" });

    const pages = await extractPages(filePath);

    if (pages.length > MAX_PDF_PAGES) {
      throw new Error(
        `PDF has ${pages.length} pages. The maximum is ${MAX_PDF_PAGES}.`
      );
    }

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

    const document = await Document.findById(documentId);
    if (!document) return;

    await Chunk.insertMany(
      chunks.map((chunk, i) => ({
        ...chunk,
        embedding: vectors[i],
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
    await Document.findByIdAndUpdate(documentId, {
      status: "failed",
      errorMessage:
        error instanceof Error ? error.message : "Processing failed",
    });
  } finally {
    await fs.promises.unlink(filePath).catch(() => {});
  }
};