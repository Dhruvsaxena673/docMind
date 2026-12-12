export const DB_NAME = "docmind";
export const MAX_PDF_SIZE_MB = 10;
export const CHUNK_SIZE = 800;
export const CHUNK_OVERLAP = 150;
export const EMBEDDING_DIMENSIONS = 768;
export const EMBED_BATCH_SIZE = 50;
export const TOP_K = 6;
export const MIN_SIMILARITY = 0.645;
export const MAX_QUESTION_LENGTH = 500;
export const MAX_DOCUMENTS_PER_USER = 10;
export const MAX_PDF_PAGES = 100;
export const CHAT_HISTORY_LIMIT = 100;

export const DOCUMENT_STATUSES = [
  "uploaded",
  "processing",
  "ready",
  "failed",
] as const;