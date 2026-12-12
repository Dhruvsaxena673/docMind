import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../utils/ApiError.js";

let client: GoogleGenAI | null = null;

export const getGeminiClient = (): GoogleGenAI => {
  if (!client) {
    if (!process.env.GEMINI_API_KEY) {
      throw new ApiError(500, "GEMINI_API_KEY is missing in .env");
    }
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
};