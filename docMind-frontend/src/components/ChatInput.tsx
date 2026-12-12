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
    <div className="border-t border-slate-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <div className="flex-1">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            maxLength={MAX_QUESTION_LENGTH}
            rows={2}
            placeholder={
              disabled ? "Waiting for the document..." : "Ask a question about this document"
            }
            className="w-full resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
          />
          {value.length > 400 && (
            <p className="text-right text-xs text-slate-500">
              {value.length}/{MAX_QUESTION_LENGTH}
            </p>
          )}
        </div>
        <Button onClick={() => void submit()} isLoading={isSending} disabled={disabled || !value.trim()}>
          Ask
        </Button>
      </div>
    </div>
  );
}