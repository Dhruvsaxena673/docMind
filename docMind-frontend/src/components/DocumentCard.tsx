import { useState } from "react";
import { Link } from "react-router";
import { Button } from "./ui/Button";
import { StatusBadge } from "./StatusBadge";
import { formatDate, formatFileSize } from "../utils/format";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { DocumentItem } from "../types";

interface DocumentCardProps {
  doc: DocumentItem;
  onDelete: (id: string) => Promise<void>;
}

export function DocumentCard({ doc, onDelete }: DocumentCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${doc.originalName}" and its chat history?`)) return;

    setError("");
    setIsDeleting(true);
    try {
      await onDelete(doc._id);
    } catch (err) {
      setError(getErrorMessage(err));
      setIsDeleting(false);
    }
  };

  const details = [
    formatFileSize(doc.fileSize),
    doc.status === "ready" ? `${doc.pageCount} pages` : null,
    formatDate(doc.createdAt),
  ].filter(Boolean) as string[];

  return (
    <li className="group flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:border-orange-300 hover:shadow-[0_16px_32px_-20px_rgb(194_65_12/0.45)] sm:flex-nowrap">
      <Link
        to={`/documents/${doc._id}`}
        className="flex min-w-0 basis-full items-center gap-4 sm:flex-1 sm:basis-auto"
      >
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5" />
            <path d="M9 13h6M9 17h4" />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold group-hover:text-orange-700">
            {doc.originalName}
          </span>
          <span className="mt-1 flex flex-wrap gap-x-3 text-xs text-ink-soft">
            {details.map((detail) => (
              <span key={detail}>{detail}</span>
            ))}
          </span>
          {doc.status === "failed" && doc.errorMessage && (
            <span className="mt-1 block text-xs text-red-700">{doc.errorMessage}</span>
          )}
          {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
        </span>
      </Link>

      <StatusBadge status={doc.status} />

      <Button
        variant="danger"
        onClick={handleDelete}
        isLoading={isDeleting}
        aria-label={`Delete ${doc.originalName}`}
        className="px-3"
      >
        Delete
      </Button>
    </li>
  );
}
