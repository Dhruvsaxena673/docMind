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
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-nowrap">
      <Link to={`/documents/${doc._id}`} className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
        <p className="truncate font-medium">{doc.originalName}</p>
        <p className="mt-1 text-xs text-slate-500">{details}</p>
        {doc.status === "failed" && doc.errorMessage && (
          <p className="mt-1 text-xs text-red-600">{doc.errorMessage}</p>
        )}
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </Link>

      <StatusBadge status={doc.status} />

      <Button
        variant="ghost"
        onClick={handleDelete}
        isLoading={isDeleting}
        aria-label={`Delete ${doc.originalName}`}
      >
        Delete
      </Button>
    </li>
  );
}