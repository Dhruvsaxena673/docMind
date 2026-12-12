import { isValidObjectId } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Document } from "../models/document.model.js";
import { Message } from "../models/message.model.js";
import { answerQuestion } from "../services/qa.service.js";
import { MAX_QUESTION_LENGTH, CHAT_HISTORY_LIMIT } from "../constants.js";

const getOwnedDocument = async (documentId: string, ownerId: string) => {
  if (!isValidObjectId(documentId)) {
    throw new ApiError(400, "Invalid document id");
  }

  const document = await Document.findOne({
    _id: documentId,
    owner: ownerId,
  });
  if (!document) {
    throw new ApiError(404, "Document not found");
  }
  return document;
};

const askQuestion = asyncHandler(async (req, res) => {
  const documentId = Array.isArray(req.params.documentId)
    ? req.params.documentId[0] ?? ""
    : req.params.documentId;
  const { question } = req.body;
  const ownerId = String(req.user?._id);

  if (typeof question !== "string" || question.trim() === "") {
    throw new ApiError(400, "question is required");
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    throw new ApiError(
      400,
      `question must be at most ${MAX_QUESTION_LENGTH} characters`
    );
  }

  const document = await getOwnedDocument(documentId, ownerId);
  if (document.status !== "ready") {
    throw new ApiError(
      409,
      `Document is not ready yet (status: ${document.status})`
    );
  }

  const cleanQuestion = question.trim();
  const result = await answerQuestion(cleanQuestion, documentId, ownerId);

  await Message.insertMany([
    {
      document: document._id,
      owner: ownerId,
      role: "user",
      content: cleanQuestion,
    },
    {
      document: document._id,
      owner: ownerId,
      role: "assistant",
      content: result.answer,
      answerable: result.answerable,
      sources: result.sources,
    },
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        answerable: result.answerable,
        answer: result.answer,
        sources: result.sources,
        bestScore: result.bestScore,
      },
      result.answerable
        ? "Answer generated successfully"
        : "No relevant content found"
    )
  );
});

const getChatHistory = asyncHandler(async (req, res) => {
  const documentId = Array.isArray(req.params.documentId)
    ? req.params.documentId[0] ?? ""
    : req.params.documentId;
  const ownerId = String(req.user?._id);
  await getOwnedDocument(documentId, ownerId);

  const latest = await Message.find({ document: documentId, owner: ownerId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(CHAT_HISTORY_LIMIT);

  const messages = latest.reverse();

  return res
    .status(200)
    .json(new ApiResponse(200, messages, "Chat history fetched successfully"));
});

const clearChatHistory = asyncHandler(async (req, res) => {
  const documentId = Array.isArray(req.params.documentId)
    ? req.params.documentId[0] ?? ""
    : req.params.documentId;
  const ownerId = String(req.user?._id);
  await getOwnedDocument(documentId, ownerId);

  await Message.deleteMany({ document: documentId, owner: ownerId });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Chat history cleared"));
});

export { askQuestion, getChatHistory, clearChatHistory };