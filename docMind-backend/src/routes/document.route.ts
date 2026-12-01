import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { deleteDocument, getDocumentById, getMyDocuments, uploadDocument } from "../controllers/document.controller.js";
import { askQuestion } from "../controllers/qa.controller.js";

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

export default router;