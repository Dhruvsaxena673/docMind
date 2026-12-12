export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  fullName: string;
  createdAt: string;
  updatedAt: string;
}

export type DocumentStatus = "uploaded" | "processing" | "ready" | "failed";

export interface DocumentItem {
  _id: string;
  originalName: string;
  fileSize: number;
  pageCount: number;
  chunkCount: number;
  status: DocumentStatus;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Source {
  citation: number;
  pageNumber: number;
  text: string;
  score: number;
}

export interface ChatMessage {
  _id: string;
  role: "user" | "assistant";
  content: string;
  answerable?: boolean;
  sources: Source[];
  createdAt: string;
}

export interface AskResult {
  answerable: boolean;
  answer: string;
  sources: Source[];
  bestScore: number;
}