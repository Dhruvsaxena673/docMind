import "dotenv/config";
import connectDB from "./db/index.js";
import { app } from "./app.js";
import { validateEnv } from "./utils/validateEnv.js";
import { Document } from "./models/document.model.js";

validateEnv();

const PORT = process.env.PORT || 8000;

const markStaleDocumentsFailed = async () => {
  await Document.updateMany(
    { status: { $in: ["uploaded", "processing"] } },
    {
      status: "failed",
      errorMessage:
        "Server restarted while processing. Please upload the file again.",
    }
  );
};

connectDB()
  .then(async () => {
    await markStaleDocumentsFailed();

    const server = app.listen(PORT, () => {
      console.log(`Server is running at port: ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server error: ", error);
    });
  })
  .catch((error) => {
    console.error("MONGO db connection failed !!! ", error);
  });