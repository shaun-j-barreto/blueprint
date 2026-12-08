import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "light" | "dark";

export function BrandMark({
  tone = "dark",
  className = "",
}: {
  tone?: Tone;
  className?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative flex h-8 w-8 items-center justify-center rounded-lg border text-[13px] font-black tracking-tight",
          tone === "dark"
            ? "border-white/15 bg-white text-[#08080a] shadow-[0_10px_30px_-14px_rgba(99,102,241,0.9)]"
            : "border-brand-900 bg-brand-900 text-brand-100",
        )}
      >
        B
        <span
          aria-hidden="true"
          className={cn(
            "absolute -top-1 -right-1 h-2 w-2 rounded-full border bg-indigo-400",
            tone === "dark" ? "border-[#08080a]" : "border-brand-100",
          )}
        />
      </span>
      <span
        className={cn(
          "text-[15px] font-semibold tracking-tight",
          tone === "dark" ? "text-foreground" : "text-brand-900",
        )}
      >
        BluePrint
      </span>
    </span>
  );
}

export function Eyebrow({
  children,
  tone = "dark",
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase",
        tone === "dark"
          ? "border-white/10 bg-white/[0.03] text-indigo-300"
          : "border-indigo-600/30 bg-indigo-50 text-indigo-700",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          tone === "dark" ? "bg-indigo-400" : "bg-indigo-600",
        )}
      />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "dark",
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
      className={cn(
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl",
        className,
      )}
    >
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2
        className={cn(
          "mt-5 text-[2rem] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-5xl",
          tone === "dark" ? "text-foreground" : "text-brand-900",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 max-w-2xl text-sm leading-relaxed sm:text-base",
            align === "center" ? "mx-auto" : "",
            tone === "dark" ? "text-muted-foreground" : "text-brand-700",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
