import type { LucideIcon } from "lucide-react";

type Tone = "indigo" | "emerald" | "amber" | "slate";

const TONES: Record<Tone, string> = {
  indigo:
    "border-indigo-600/40 text-indigo-600 dark:border-indigo-400/40 dark:text-indigo-400",
  emerald:
    "border-emerald-600/40 text-emerald-600 dark:border-emerald-400/40 dark:text-emerald-400",
  amber:
    "border-amber-600/40 text-amber-600 dark:border-amber-400/40 dark:text-amber-400",
  slate: "border-brand-500/70 bg-brand-200 text-brand-700",
};

export type Stat = {
  label: string;
  value: number | string;
  hint: string;
  icon: LucideIcon;
  tone: Tone;
};

export default function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {stats.map(({ label, value, hint, icon: Icon, tone }) => (
        <div
          key={label}
          className="rounded-lg border border-brand-500/80 bg-brand-100 p-3 transition-colors hover:border-brand-600"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-brand-700 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase">
              {label}
            </p>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-md border ${TONES[tone]}`}
            >
              <Icon className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>
          <p className="text-brand-900 mt-2 text-xl font-semibold tracking-tight tabular-nums">
            {value}
          </p>
          <p className="text-brand-700 mt-0.5 text-[10px]">{hint}</p>
        </div>
      ))}
    </div>
  );
}
