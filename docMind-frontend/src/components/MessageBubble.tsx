import { useState, type ReactNode } from "react";
import { AnswerText } from "./AnswerText";
import { LogoMark } from "./Logo";
import type { ChatMessage } from "../types";

export function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-orange-500 px-4 py-2.5 text-[15px] font-medium leading-6 text-ink shadow-[0_10px_20px_-12px_rgb(234_88_12/0.8)]">
        {text}
      </div>
    </div>
  );
}

function AssistantRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <LogoMark className="mt-1 h-7 w-7 shrink-0" />
      <div className="min-w-0 max-w-[88%]">{children}</div>
    </div>
  );
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const [openCitation, setOpenCitation] = useState<number | null>(null);

  if (message.role === "user") {
    return <UserBubble text={message.content} />;
  }

  const toggleCitation = (citation: number) =>
    setOpenCitation((current) => (current === citation ? null : citation));

  const activeSource = message.sources.find((s) => s.citation === openCitation);

  if (message.answerable === false) {
    return (
      <AssistantRow>
        <div className="rounded-2xl rounded-tl-md border border-line bg-white px-4 py-3.5 shadow-sm">
          <p className="font-display text-base font-bold">Not found in this document</p>
          <p className="mt-1 text-sm leading-6 text-ink">{message.content}</p>
          <p className="mt-2 text-xs leading-5 text-ink-soft">
            Try rephrasing your question, or check that this document covers the topic.
            DocMind only answers from what is written in the PDF.
          </p>
        </div>
      </AssistantRow>
    );
  }

  return (
    <AssistantRow>
      <div className="space-y-2.5">
        <div className="rounded-2xl rounded-tl-md border border-line bg-white px-4 py-3.5 shadow-sm">
          <AnswerText
            text={message.content}
            validCitations={message.sources.map((s) => s.citation)}
            activeCitation={openCitation}
            onCitationClick={toggleCitation}
          />
        </div>

        {message.sources.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-ink-soft">Sources</span>
            {message.sources.map((source) => (
              <button
                key={source.citation}
                type="button"
                onClick={() => toggleCitation(source.citation)}
                aria-pressed={openCitation === source.citation}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  openCitation === source.citation
                    ? "bg-orange-500 text-ink"
                    : "bg-white text-ink-soft ring-1 ring-line hover:bg-orange-50 hover:text-ink"
                }`}
              >
                {source.citation} · page {source.pageNumber}
              </button>
            ))}
          </div>
        )}

        {activeSource && (
          <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-orange-700">
              Source {activeSource.citation}, page {activeSource.pageNumber}
            </p>
            <p className="mt-2 whitespace-pre-wrap break-words text-[13px] leading-7 text-ink">
              <span className="marker">{activeSource.text}</span>
            </p>
          </div>
        )}
      </div>
    </AssistantRow>
  );
}
