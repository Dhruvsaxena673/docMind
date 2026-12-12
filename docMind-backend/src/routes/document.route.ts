import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { deleteDocument, getDocumentById, getMyDocuments, uploadDocument } from "../controllers/document.controller.js";
import {askQuestion,getChatHistory,clearChatHistory} from "../controllers/qa.controller.js";
import { uploadLimiter, askLimiter } from "../middlewares/rateLimit.middleware.js";
const router = Router();

router.use(verifyJWT);

router
  .route("/")
  .get(getMyDocuments)
  .post(uploadLimiter,upload.single("file"), uploadDocument);

router
  .route("/:documentId")
  .get(getDocumentById)
  .delete(deleteDocument);

router
  .route("/:documentId/ask")
  .post(askLimiter,askQuestion);

router
  .route("/:documentId/messages")
    .get(getChatHistory)
    .delete(clearChatHistory);

router
  .route("/")
  .get(getMyDocuments)
  .post(uploadLimiter, upload.single("file"), uploadDocument);

router.route("/:documentId/ask").post(askLimiter, askQuestion);

export default router;