import type { ReactNode } from "react";

type Tone = "light" | "dark";

export function BrandMark({
  tone = "light",
  className = "",
}: {
  tone?: Tone;
  className?: string;
}) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span
        className={`relative flex h-8 w-8 items-center justify-center border text-[13px] font-black tracking-tight ${
          tone === "dark"
            ? "border-brand-100 bg-brand-100 text-brand-900"
            : "border-brand-900 bg-brand-900 text-brand-100"
        }`}
      >
        B
        <span
          aria-hidden="true"
          className={`absolute -top-1 -right-1 h-2 w-2 border bg-indigo-500 ${
            tone === "dark" ? "border-brand-900" : "border-brand-100"
          }`}
        />
      </span>
      <span
        className={`text-[15px] font-semibold tracking-tight ${
          tone === "dark" ? "text-brand-100" : "text-brand-900"
        }`}
      >
        BluePrint
      </span>
    </span>
  );
}

export function Eyebrow({
  children,
  tone = "light",
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase ${
        tone === "dark" ? "text-indigo-300" : "text-indigo-700"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 ${
          tone === "dark" ? "bg-indigo-300" : "bg-indigo-600"
        }`}
      />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "light",
  align = "left",
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: Tone;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={`${align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} ${className}`}
    >
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2
        className={`mt-4 text-[2rem] leading-[1.04] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-5xl ${
          tone === "dark" ? "text-brand-100" : "text-brand-900"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-base ${
            align === "center" ? "mx-auto" : ""
          } ${tone === "dark" ? "text-brand-500" : "text-brand-700"}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
