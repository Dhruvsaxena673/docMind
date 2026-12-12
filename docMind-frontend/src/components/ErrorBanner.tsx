import { Button } from "./ui/Button";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
      role="alert"
    >
      <span>{message}</span>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry} className="shrink-0 text-red-700">
          Retry
        </Button>
      )}
    </div>
  );
}