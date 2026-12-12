export function Spinner({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <div
      className={`${className} animate-spin rounded-full border-2 border-orange-200 border-t-orange-600`}
      role="status"
      aria-label="Loading"
    />
  );
}
