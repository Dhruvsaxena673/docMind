import { useCallback, useEffect, useState } from "react";
import { getDocumentsRequest } from "../api/documents.api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { DocumentItem } from "../types";

const POLL_INTERVAL_MS = 3000;

export function useDocuments() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const list = await getDocumentsRequest();
      setDocuments(list);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const hasPending = documents.some(
    (doc) => doc.status === "uploaded" || doc.status === "processing"
  );

  useEffect(() => {
    if (!hasPending) return;

    const intervalId = setInterval(() => void refresh(), POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [hasPending, refresh]);

  return { documents, isLoading, error, refresh };
}