import { AppHeader } from "../components/AppHeader";
import { UploadBox } from "../components/UploadBox";
import { DocumentCard } from "../components/DocumentCard";
import { Spinner } from "../components/ui/Spinner";
import { useDocuments } from "../hooks/useDocuments";
import { deleteDocumentRequest } from "../api/documents.api";
import { WakeUpNotice } from "../components/WakeUpNotice";
import { ErrorBanner } from "../components/ErrorBanner";

export default function DashboardPage() {
  const { documents, isLoading, error, refresh } = useDocuments();

  const handleDelete = async (id: string) => {
    await deleteDocumentRequest(id);
    await refresh();
  };

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="mx-auto max-w-4xl px-4 py-6">
        <UploadBox onUploaded={refresh} />

        <h2 className="mb-3 mt-8 text-lg font-semibold">Your documents</h2>

        {error && (
          <div className="mb-3">
            <ErrorBanner message={error} onRetry={() => void refresh()} />
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center py-10">
            <Spinner className="h-8 w-8" />
            <WakeUpNotice />
          </div>
        ) : documents.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
            No documents yet. Upload a PDF to get started.
          </p>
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