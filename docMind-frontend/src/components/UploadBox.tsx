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
        className={`flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-4 py-10 text-center transition disabled:cursor-not-allowed ${
          isDragging
            ? "border-orange-500 bg-orange-50"
            : "border-orange-300 bg-white/80 hover:border-orange-500 hover:bg-orange-50/70"
        }`}
      >
        {isUploading ? (
          <>
            <Spinner className="h-8 w-8" />
            <span className="text-sm font-medium text-ink-soft">Uploading your PDF...</span>
          </>
        ) : (
          <>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-ink shadow-[0_12px_24px_-12px_rgb(234_88_12/0.8)]">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 16V5" />
                <path d="m7 9 5-5 5 5" />
                <path d="M5 19h14" />
              </svg>
            </span>
            <span className="font-display text-lg font-bold">Drop a PDF here, or click to browse</span>
            <span className="text-sm text-ink-soft">
              PDFs with selectable text, up to {MAX_PDF_SIZE_MB} MB
            </span>
          </>
        )}
      </button>

      {error && (
        <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
