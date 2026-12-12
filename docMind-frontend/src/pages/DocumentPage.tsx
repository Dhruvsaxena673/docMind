import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { AppHeader } from "../components/AppHeader";
import { ChatInput } from "../components/ChatInput";
import { MessageBubble } from "../components/MessageBubble";
import { StatusBadge } from "../components/StatusBadge";
import { Button } from "../components/ui/Button";
import { Spinner } from "../components/ui/Spinner";
import { useDocument } from "../hooks/useDocument";
import {
  askQuestionRequest,
  clearMessagesRequest,
  getMessagesRequest,
} from "../api/documents.api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { ChatMessage } from "../types";

export default function DocumentPage() {
  const { documentId = "" } = useParams();
  const { doc, isLoading, error } = useDocument(documentId);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatError, setChatError] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isReady = doc?.status === "ready";

  useEffect(() => {
    if (!isReady) return;

    let cancelled = false;
    getMessagesRequest(documentId)
      .then((history) => {
        if (!cancelled) setMessages(history);
      })
      .catch((err) => {
        if (!cancelled) setChatError(getErrorMessage(err));
      });

    return () => {
      cancelled = true;
    };
  }, [isReady, documentId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, pendingQuestion]);

  const handleAsk = async (question: string): Promise<boolean> => {
    setChatError("");
    setIsAsking(true);
    setPendingQuestion(question);

    try {
      const result = await askQuestionRequest(documentId, question);
      const now = new Date().toISOString();

      setMessages((previous) => [
        ...previous,
        {
          _id: `local-user-${Date.now()}`,
          role: "user",
          content: question,
          sources: [],
          createdAt: now,
        },
        {
          _id: `local-assistant-${Date.now()}`,
          role: "assistant",
          content: result.answer,
          answerable: result.answerable,
          sources: result.sources,
          createdAt: now,
        },
      ]);
      return true;
    } catch (err) {
      setChatError(getErrorMessage(err));
      return false;
    } finally {
      setIsAsking(false);
      setPendingQuestion(null);
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Clear this conversation?")) return;

    try {
      await clearMessagesRequest(documentId);
      setMessages([]);
      setChatError("");
    } catch (err) {
      setChatError(getErrorMessage(err));
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="min-h-dvh">
        <AppHeader />
        <main className="mx-auto max-w-3xl px-4 py-10 text-center">
          <p className="text-red-700">{error || "Document not found."}</p>
          <Link to="/dashboard" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline">
            Back to dashboard
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col">
      <AppHeader />

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2">
          <Link to="/dashboard" className="text-sm text-indigo-600 hover:underline">
            ← Back
          </Link>
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{doc.originalName}</p>
          <StatusBadge status={doc.status} />
          {isReady && messages.length > 0 && (
            <Button variant="ghost" onClick={handleClear}>
              Clear chat
            </Button>
          )}
        </div>
      </div>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-6" aria-live="polite">
          {(doc.status === "uploaded" || doc.status === "processing") && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              Your document is being processed. This usually takes under a minute, and this page will update by itself.
            </div>
          )}

          {doc.status === "failed" && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <p className="font-medium">Processing failed.</p>
              <p className="mt-1">{doc.errorMessage}</p>
              <Link to="/dashboard" className="mt-2 inline-block font-medium underline">
                Delete it and upload again
              </Link>
            </div>
          )}

          {isReady && messages.length === 0 && !pendingQuestion && (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Ask a question about <span className="font-medium">{doc.originalName}</span>.
              Answers come only from this document, with page citations you can check.
            </div>
          )}

          {messages.map((message) => (
            <MessageBubble key={message._id} message={message} />
          ))}

          {pendingQuestion && (
            <>
              <div className="flex justify-end">
                <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-2 text-sm text-white">
                  {pendingQuestion}
                </div>
              </div>
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                  <Spinner className="h-4 w-4" />
                  Searching the document...
                </div>
              </div>
            </>
          )}

          {chatError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {chatError}
            </p>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      <ChatInput disabled={!isReady} isSending={isAsking} onSend={handleAsk} />
    </div>
  );
}