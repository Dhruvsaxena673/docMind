export function LogoMark({
  className = "h-8 w-8",
  onOrange = false,
}: {
  className?: string;
  onOrange?: boolean;
}) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill={onOrange ? "#2A211B" : "#F97316"} />
      <path
        d="M10 7h8l5 5v13a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"
        fill="#FFF8F0"
      />
      <path d="M18 7l5 5h-4a1 1 0 0 1-1-1z" fill="#FFD9AE" />
      <rect x="12" y="15" width="8" height="2.8" rx="1.4" fill="#F97316" opacity=".6" />
      <rect x="12" y="20.5" width="6" height="1.8" rx=".9" fill="#2A211B" opacity=".35" />
    </svg>
  );
}

export function Logo({
  className = "",
  onOrange = false,
}: {
  className?: string;
  onOrange?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark onOrange={onOrange} />
      <span className="font-display text-xl font-bold tracking-tight">DocMind</span>
    </span>
  );
}
