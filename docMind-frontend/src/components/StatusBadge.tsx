import type { DocumentStatus } from "../types";
import { Spinner } from "./ui/Spinner";

const STATUS_STYLES: Record<DocumentStatus, { label: string; className: string }> = {
  uploaded: { label: "Queued", className: "bg-slate-100 text-slate-700" },
  processing: { label: "Processing", className: "bg-amber-100 text-amber-800" },
  ready: { label: "Ready", className: "bg-green-100 text-green-800" },
  failed: { label: "Failed", className: "bg-red-100 text-red-800" },
};

export function StatusBadge({ status }: { status: DocumentStatus }) {
  const { label, className } = STATUS_STYLES[status];
  const isPending = status === "uploaded" || status === "processing";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
    >
      {isPending && <Spinner className="h-3 w-3" />}
      {label}
    </span>
  );
}