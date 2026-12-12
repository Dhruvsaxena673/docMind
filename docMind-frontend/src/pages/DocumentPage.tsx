import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { AppHeader } from "../components/AppHeader";
import { ChatInput } from "../components/ChatInput";
import { MessageBubble, UserBubble } from "../components/MessageBubble";
import { LogoMark } from "../components/Logo";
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

const STARTER_QUESTIONS = [
  "Summarize this document",
  "What are the key numbers or dates?",
  "What are the main conclusions?",
];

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
          <p className="font-medium text-red-700">{error || "Document not found."}</p>
          <Link to="/dashboard" className="mt-4 inline-block text-sm font-semibold text-orange-700 hover:underline">
            Back to dashboard
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col">
      <AppHeader />

      <div className="border-b border-line bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 text-sm font-semibold text-orange-700 hover:underline"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back
          </Link>
          <p className="min-w-0 flex-1 truncate text-sm font-semibold">{doc.originalName}</p>
          <StatusBadge status={doc.status} />
          {isReady && messages.length > 0 && (
            <Button variant="ghost" onClick={handleClear} className="py-1.5">
              Clear chat
            </Button>
          )}
        </div>
      </div>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-6" aria-live="polite">
          {(doc.status === "uploaded" || doc.status === "processing") && (
            <div className="flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-ink">
              <Spinner className="h-5 w-5 shrink-0" />
              <p>
                Your document is being processed. This usually takes under a minute, and this
                page will update by itself.
              </p>
            </div>
          )}

          {doc.status === "failed" && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <p className="font-medium">Processing failed.</p>
              <p className="mt-1">{doc.errorMessage}</p>
              <Link to="/dashboard" className="mt-2 inline-block font-medium underline">
                Delete it and upload again
              </Link>
            </div>
          )}

          {isReady && messages.length === 0 && !pendingQuestion && (
            <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-sm">
              <LogoMark className="mx-auto h-12 w-12" />
              <h2 className="mt-4 font-display text-2xl font-bold">Ask anything about this PDF</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">
                Answers come only from{" "}
                <span className="marker font-semibold text-ink">{doc.originalName}</span>, with
                page citations you can check.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {STARTER_QUESTIONS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    disabled={isAsking}
                    onClick={() => void handleAsk(starter)}
                    className="rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-800 transition hover:border-orange-400 hover:bg-orange-100 disabled:opacity-55"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <MessageBubble key={message._id} message={message} />
          ))}

          {pendingQuestion && (
            <>
              <UserBubble text={pendingQuestion} />
              <div className="flex items-start gap-3">
                <LogoMark className="mt-1 h-7 w-7 shrink-0" />
                <div className="flex items-center gap-2.5 rounded-2xl rounded-tl-md border border-line bg-white px-4 py-3 text-sm text-ink-soft shadow-sm">
                  <Spinner className="h-4 w-4" />
                  Searching the document...
                </div>
              </div>
            </>
          )}

          {chatError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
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