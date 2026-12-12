import { api } from "./axios";
import type {
  ApiResponse,
  AskResult,
  ChatMessage,
  DocumentItem,
} from "../types";

export const getDocumentsRequest = async (): Promise<DocumentItem[]> => {
  const res = await api.get<ApiResponse<DocumentItem[]>>("/documents");
  return res.data.data;
};

export const getDocumentRequest = async (id: string): Promise<DocumentItem> => {
  const res = await api.get<ApiResponse<DocumentItem>>(`/documents/${id}`);
  return res.data.data;
};

export const uploadDocumentRequest = async (file: File): Promise<DocumentItem> => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post<ApiResponse<DocumentItem>>("/documents", formData);
  return res.data.data;
};

export const deleteDocumentRequest = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}`);
};

export const getMessagesRequest = async (id: string): Promise<ChatMessage[]> => {
  const res = await api.get<ApiResponse<ChatMessage[]>>(`/documents/${id}/messages`);
  return res.data.data;
};

export const clearMessagesRequest = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}/messages`);
};

export const askQuestionRequest = async (
  id: string,
  question: string
): Promise<AskResult> => {
  const res = await api.post<ApiResponse<AskResult>>(`/documents/${id}/ask`, {
    question,
  });
  return res.data.data;
};