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
    <p className="whitespace-pre-wrap text-sm leading-relaxed">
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
                  className={`mx-0.5 rounded px-1.5 text-xs font-semibold transition ${
                    activeCitation === n
                      ? "bg-indigo-600 text-white"
                      : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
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