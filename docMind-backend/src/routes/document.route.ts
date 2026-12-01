import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { deleteDocument, getDocumentById, getMyDocuments, uploadDocument } from "../controllers/document.controller.js";
import {
  askQuestion,
  getChatHistory,
  clearChatHistory,
} from "../controllers/qa.controller.js";
const router = Router();

router.use(verifyJWT);

router
  .route("/")
  .get(getMyDocuments)
  .post(upload.single("file"), uploadDocument);

router
  .route("/:documentId")
  .get(getDocumentById)
  .delete(deleteDocument);

router
  .route("/:documentId/ask")
  .post(askQuestion);

router
  .route("/:documentId/messages")
    .get(getChatHistory)
    .delete(clearChatHistory);

export default router;