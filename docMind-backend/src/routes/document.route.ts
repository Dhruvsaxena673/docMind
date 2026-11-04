import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { deleteDocument, getDocumentById, getMyDocuments, uploadDocument } from "../controllers/document.controller.js";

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

export default router;