import { useCallback, useEffect, useState } from "react";
import { getDocumentRequest } from "../api/documents.api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { DocumentItem } from "../types";

const POLL_INTERVAL_MS = 3000;

export function useDocument(documentId: string) {
  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setDoc(await getDocumentRequest(documentId));
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const isPending = doc?.status === "uploaded" || doc?.status === "processing";

  useEffect(() => {
    if (!isPending) return;

    const intervalId = setInterval(() => void refresh(), POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isPending, refresh]);

  return { doc, isLoading, error, refresh };
}