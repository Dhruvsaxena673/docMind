import { useRef, useState, type DragEvent } from "react";
import { uploadDocumentRequest } from "../api/documents.api";
import { getErrorMessage } from "../utils/getErrorMessage";
import { MAX_PDF_SIZE_MB } from "../utils/constant.js";
import { Spinner } from "./ui/Spinner";

interface UploadBoxProps {
  onUploaded: () => Promise<void>;
}

export function UploadBox({ onUploaded }: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }
    if (file.size > MAX_PDF_SIZE_MB * 1024 * 1024) {
      setError(`File is too large. The maximum is ${MAX_PDF_SIZE_MB} MB.`);
      return;
    }

    setIsUploading(true);
    try {
      await uploadDocumentRequest(file);
      await onUploaded();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      <button
        type="button"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition disabled:cursor-not-allowed ${
          isDragging
            ? "border-indigo-500 bg-indigo-50"
            : "border-slate-300 bg-white hover:border-indigo-400"
        }`}
      >
        {isUploading ? (
          <>
            <Spinner className="h-6 w-6" />
            <span className="text-sm text-slate-600">Uploading...</span>
          </>
        ) : (
          <>
            <span className="font-medium">Click to upload or drag a PDF here</span>
            <span className="text-xs text-slate-500">
              PDFs with selectable text, up to {MAX_PDF_SIZE_MB} MB
            </span>
          </>
        )}
      </button>

      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}