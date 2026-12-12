import { useState, type KeyboardEvent } from "react";
import { Button } from "./ui/Button";

const MAX_QUESTION_LENGTH = 500;

interface ChatInputProps {
  disabled: boolean;
  isSending: boolean;
  onSend: (question: string) => Promise<boolean>;
}

export function ChatInput({ disabled, isSending, onSend }: ChatInputProps) {
  const [value, setValue] = useState("");

  const submit = async () => {
    const question = value.trim();
    if (!question || disabled || isSending) return;

    const succeeded = await onSend(question);
    if (succeeded) setValue("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  };

  return (
    <div className="border-t border-line bg-cream/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <div className="flex-1">
          <label htmlFor="question" className="sr-only">
            Your question
          </label>
          <textarea
            id="question"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            maxLength={MAX_QUESTION_LENGTH}
            rows={2}
            placeholder={
              disabled ? "Waiting for the document..." : "Ask a question about this document"
            }
            className="w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-[15px] text-ink shadow-sm outline-none transition placeholder:text-ink-soft/60 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 disabled:bg-stone-100"
          />
          {value.length > 400 && (
            <p className="text-right text-xs text-ink-soft">
              {value.length}/{MAX_QUESTION_LENGTH}
            </p>
          )}
        </div>
        <Button
          onClick={() => void submit()}
          isLoading={isSending}
          disabled={disabled || !value.trim()}
          className="mb-0.5 h-12 px-6"
        >
          Ask
        </Button>
      </div>
    </div>
  );
}
