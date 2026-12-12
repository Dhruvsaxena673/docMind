import { AppHeader } from "../components/AppHeader";
import { UploadBox } from "../components/UploadBox";
import { DocumentCard } from "../components/DocumentCard";
import { Spinner } from "../components/ui/Spinner";
import { useDocuments } from "../hooks/useDocuments";
import { useAuth } from "../hooks/useAuth";
import { deleteDocumentRequest } from "../api/documents.api";
import { WakeUpNotice } from "../components/WakeUpNotice";
import { ErrorBanner } from "../components/ErrorBanner";

export default function DashboardPage() {
  const { user } = useAuth();
  const { documents, isLoading, error, refresh } = useDocuments();

  const firstName = user?.fullName?.split(" ")[0];
  const readyCount = documents.filter((doc) => doc.status === "ready").length;

  const handleDelete = async (id: string) => {
    await deleteDocumentRequest(id);
    await refresh();
  };

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6">
        <section>
          <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            {firstName ? `Hi ${firstName}, what are we reading today?` : "What are we reading today?"}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft">
            Upload a PDF and ask questions in plain language. Every answer points back to the
            page it came from, so you can check it yourself.
          </p>
        </section>

        <div className="mt-8">
          <UploadBox onUploaded={refresh} />
        </div>

        <div className="mb-4 mt-12 flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">Your documents</h2>
          {!isLoading && documents.length > 0 && (
            <p className="text-sm text-ink-soft">
              {documents.length} {documents.length === 1 ? "document" : "documents"}, {readyCount} ready
            </p>
          )}
        </div>

        {error && (
          <div className="mb-4">
            <ErrorBanner message={error} onRetry={() => void refresh()} />
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center py-12">
            <Spinner className="h-8 w-8" />
            <WakeUpNotice />
          </div>
        ) : documents.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-orange-300 bg-white/70 px-6 py-12 text-center">
            <svg viewBox="0 0 64 64" className="mx-auto h-16 w-16" fill="none" aria-hidden="true">
              <rect x="14" y="8" width="36" height="48" rx="6" fill="#fff" stroke="#F97316" strokeWidth="2.5" />
              <rect x="22" y="22" width="20" height="5" rx="2.5" fill="#FFD9AE" />
              <rect x="22" y="33" width="14" height="3" rx="1.5" fill="#F0E2D2" />
              <rect x="22" y="40" width="17" height="3" rx="1.5" fill="#F0E2D2" />
            </svg>
            <p className="mt-4 font-display text-lg font-bold">Nothing here yet</p>
            <p className="mt-1 text-sm text-ink-soft">
              Upload your first PDF above and your questions will have somewhere to land.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {documents.map((doc) => (
              <DocumentCard key={doc._id} doc={doc} onDelete={handleDelete} />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
