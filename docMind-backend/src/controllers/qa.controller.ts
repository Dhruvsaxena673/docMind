import { isValidObjectId } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { DocumentModel } from "../models/document.model";
import { retrieveRelevantChunks } from "../services/retrieval.service";
import { generateAnswer, NOT_FOUND_TOKEN } from "../services/generation.service";
import { MIN_SIMILARITY, MAX_QUESTION_LENGTH } from "../constants";

const NOT_FOUND_MESSAGE =
  "I couldn't find the answer to this in the document.";

const askQuestion = asyncHandler(async (req, res) => {
  const { documentId } = req.params;
  const { question } = req.body;

  if (!isValidObjectId(documentId)) {
    throw new ApiError(400, "Invalid document id");
  }
  if (typeof question !== "string" || question.trim() === "") {
    throw new ApiError(400, "question is required");
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    throw new ApiError(
      400,
      `question must be at most ${MAX_QUESTION_LENGTH} characters`
    );
  }

  const ownerId = String(req.user?._id);

  const document = await DocumentModel.findOne({
    _id: documentId,
    owner: ownerId,
  });
  if (!document) {
    throw new ApiError(404, "Document not found");
  }
  if (document.status !== "ready") {
    throw new ApiError(
      409,
      `Document is not ready yet (status: ${document.status})`
    );
  }

  const retrieved = await retrieveRelevantChunks(
    question.trim(),
    documentId,
    ownerId
  );
  const bestScore = retrieved[0]?.score ?? 0;
  const relevant = retrieved.filter((chunk) => chunk.score >= MIN_SIMILARITY);

  if (relevant.length === 0) {
    return res.status(200).json(
      new ApiResponse(
        200,
        { answerable: false, answer: NOT_FOUND_MESSAGE, sources: [], bestScore },
        "No relevant content found"
      )
    );
  }

  const answer = await generateAnswer(question.trim(), relevant);

  if (answer.startsWith(NOT_FOUND_TOKEN)) {
    return res.status(200).json(
      new ApiResponse(
        200,
        { answerable: false, answer: NOT_FOUND_MESSAGE, sources: [], bestScore },
        "No relevant content found"
      )
    );
  }

  const sources = relevant.map((chunk, i) => ({
    citation: i + 1,
    pageNumber: chunk.pageNumber,
    text: chunk.text,
    score: Number(chunk.score.toFixed(3)),
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      { answerable: true, answer, sources, bestScore },
      "Answer generated successfully"
    )
  );
});

export { askQuestion };