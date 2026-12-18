import type { ReactNode } from "react";

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const HighlightedText = ({
  text,
  query,
  className,
}: {
  text: string;
  query: string;
  className?: string;
}) => {
  const term = query.trim();

  if (!term) {
    return <span className={className}>{text}</span>;
  }

  const pattern = new RegExp(`(${escapeRegExp(term)})`, "gi");
  const parts = text.split(pattern);
  const lowerTerm = term.toLocaleLowerCase();
  const content: ReactNode[] = parts.map((part, index) =>
    part.toLocaleLowerCase() === lowerTerm ? (
      <mark
        key={`${index}-${part}`}
        className="text-brand-900 rounded-[2px] bg-indigo-500/15 px-0.5 dark:bg-indigo-400/25"
      >
        {part}
      </mark>
    ) : (
      <span key={`${index}-${part}`}>{part}</span>
    ),
  );

  return <span className={className}>{content}</span>;
};

export default HighlightedText;
