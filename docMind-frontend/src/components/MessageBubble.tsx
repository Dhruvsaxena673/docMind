import { useState } from "react";
import { AnswerText } from "./AnswerText";
import type { ChatMessage } from "../types";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const [openCitation, setOpenCitation] = useState<number | null>(null);

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-2 text-sm text-white">
          {message.content}
        </div>
      </div>
    );
  }

  const toggleCitation = (citation: number) =>
    setOpenCitation((current) => (current === citation ? null : citation));

  const activeSource = message.sources.find((s) => s.citation === openCitation);

  if (message.answerable === false) {
    return (
      <div className="flex justify-start">
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">Not found in this document</p>
          <p className="mt-1">{message.content}</p>
          <p className="mt-2 text-xs text-amber-700">
            Try rephrasing your question, or check that this document covers the topic.
            DocMind only answers from what is written in the PDF.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] space-y-2">
        <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <AnswerText
            text={message.content}
            validCitations={message.sources.map((s) => s.citation)}
            activeCitation={openCitation}
            onCitationClick={toggleCitation}
          />
        </div>

        {message.sources.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">Sources:</span>
            {message.sources.map((source) => (
              <button
                key={source.citation}
                type="button"
                onClick={() => toggleCitation(source.citation)}
                className={`rounded-full px-2.5 py-0.5 text-xs transition ${
                  openCitation === source.citation
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                [{source.citation}] page {source.pageNumber}
              </button>
            ))}
          </div>
        )}

        {activeSource && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3">
            <p className="text-xs font-semibold text-indigo-700">
              Source [{activeSource.citation}] · Page {activeSource.pageNumber}
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-700">
              {activeSource.text}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}