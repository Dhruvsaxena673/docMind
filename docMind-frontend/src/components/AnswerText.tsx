interface AnswerTextProps {
  text: string;
  validCitations: number[];
  activeCitation: number | null;
  onCitationClick: (citation: number) => void;
}

const SPLIT_PATTERN = /(\[\d+(?:\s*,\s*\d+)*\])/;
const CITATION_PATTERN = /^\[\d+(?:\s*,\s*\d+)*\]$/;

export function AnswerText({
  text,
  validCitations,
  activeCitation,
  onCitationClick,
}: AnswerTextProps) {
  const parts = text.split(SPLIT_PATTERN);

  return (
    <p className="whitespace-pre-wrap text-[15px] leading-7">
      {parts.map((part, index) => {
        if (!CITATION_PATTERN.test(part)) {
          return <span key={index}>{part}</span>;
        }

        const numbers = (part.match(/\d+/g) ?? []).map(Number);

        return (
          <span key={index}>
            {numbers.map((n) =>
              validCitations.includes(n) ? (
                <button
                  key={n}
                  type="button"
                  onClick={() => onCitationClick(n)}
                  aria-label={`Show source ${n}`}
                  className={`mx-0.5 inline-flex min-w-5 items-center justify-center rounded-md px-1.5 align-baseline text-xs font-bold transition ${
                    activeCitation === n
                      ? "bg-orange-500 text-ink"
                      : "bg-orange-100 text-orange-800 hover:bg-orange-200"
                  }`}
                >
                  {n}
                </button>
              ) : (
                <span key={n}>[{n}]</span>
              )
            )}
          </span>
        );
      })}
    </p>
  );
}
