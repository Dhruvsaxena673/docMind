import type { DocumentStatus } from "../types";
import { Spinner } from "./ui/Spinner";

const STATUS_STYLES: Record<DocumentStatus, { label: string; className: string }> = {
  uploaded: { label: "Queued", className: "bg-stone-100 text-stone-700" },
  processing: { label: "Processing", className: "bg-orange-100 text-orange-800" },
  ready: { label: "Ready", className: "bg-emerald-100 text-emerald-800" },
  failed: { label: "Failed", className: "bg-red-100 text-red-800" },
};

export function StatusBadge({ status }: { status: DocumentStatus }) {
  const { label, className } = STATUS_STYLES[status];
  const isPending = status === "uploaded" || status === "processing";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      {isPending ? (
        <Spinner className="h-3 w-3" />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      )}
      {label}
    </span>
  );
}
