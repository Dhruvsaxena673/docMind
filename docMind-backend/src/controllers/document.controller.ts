import { isValidObjectId } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Document } from "../models/document.model.js";
import { Chunk } from "../models/chunk.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { promises as fs } from "node:fs";
import { Message } from "../models/message.model.js";
import { MAX_DOCUMENTS_PER_USER } from "../constants.js";
import { processDocument } from "../services/document.service.js";

const uploadDocument = asyncHandler(async (req, res) => {
  const file = req.file;
  if (!file) {
    throw new ApiError(400, "PDF file is required (form-data key: file)");
  }

    let document;
  try {
    const documentCount = await Document.countDocuments({
      owner: req.user?._id,
    });
    if (documentCount >= MAX_DOCUMENTS_PER_USER) {
      throw new ApiError(
        403,
        `Document limit reached (${MAX_DOCUMENTS_PER_USER}). Delete one to upload more.`
      );
    }

    document = await Document.create({
      owner: req.user?._id,
      originalName: file.originalname,
      fileSize: file.size,
    });
  } catch (error) {
    await fs.unlink(file.path).catch(() => {});
    throw error;
  }

  processDocument(document._id.toString(), file.path);

  return res
    .status(202)
    .json(
      new ApiResponse(202, document, "Upload received. Processing started.")
    );
});

const getMyDocuments = asyncHandler(async (req, res) => {
  const documents = await Document.find({ owner: req.user?._id }).sort({
    createdAt: -1,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, documents, "Documents fetched successfully"));
});

const getDocumentById = asyncHandler(async (req, res) => {
  const { documentId } = req.params;
  if (!isValidObjectId(documentId)) {
    throw new ApiError(400, "Invalid document id");
  }

  const document = await Document.findOne({
    _id: documentId,
    owner: req.user?._id,
  });
  if (!document) {
    throw new ApiError(404, "Document not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, document, "Document fetched successfully"));
});

const deleteDocument = asyncHandler(async (req, res) => {
  const { documentId } = req.params;
  if (!isValidObjectId(documentId)) {
    throw new ApiError(400, "Invalid document id");
  }

  const document = await Document.findOne({
    _id: documentId,
    owner: req.user?._id,
  });
  if (!document) {
    throw new ApiError(404, "Document not found");
  }

  await Chunk.deleteMany({ document: document._id });
  await Message.deleteMany({ document: document._id });
  await document.deleteOne();
  
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Document deleted successfully"));
});

export { uploadDocument, getMyDocuments, getDocumentById, deleteDocument };