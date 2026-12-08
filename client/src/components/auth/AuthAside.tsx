"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { Check, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/marketing/blueprint";

const LINES = [
  "Four views. One source of truth.",
  "Owners, admins, members, viewers — clear from day one.",
  "Invite the team without leaving the workspace.",
  "Search stays scoped to what you can actually see.",
];

const MINI_COLUMNS = [
  {
    title: "In progress",
    dot: "bg-amber-500",
    cards: [
      { title: "Invite flow", tag: "Engineering" },
      { title: "Board polish", tag: "Design" },
    ],
  },
  {
    title: "Shipped",
    dot: "bg-emerald-500",
    cards: [
      { title: "Roles & access", tag: "Engineering" },
      { title: "Settings", tag: "Design" },
    ],
  },
];

const AVATAR_TONES = ["bg-indigo-600", "bg-amber-600", "bg-emerald-600"];

export default function AuthAside() {
  const reduceMotion = useReducedMotion();
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setLineIndex((current) => (current + 1) % LINES.length);
    }, 4600);

    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  return (
    <aside
      aria-label="About BluePrint"
      className="bg-brand-900 relative hidden min-h-screen overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-12"
    >
      <div
        aria-hidden="true"
        className="blueprint-grid-dark absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="border-brand-600/40 absolute top-0 right-0 hidden h-64 w-32 border-b border-l bg-indigo-500/[0.08] xl:block"
      />

      <div className="relative z-10">
        <BrandMark tone="dark" />
      </div>

      <div className="relative z-10 my-8 px-4">
        <div className="relative mx-auto max-w-sm">
          <div className="border-brand-600/50 border bg-white/[0.04] p-3">
            <div className="bg-brand-100 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="bg-brand-900 text-brand-100 flex h-5 w-5 items-center justify-center text-[8px] font-black">
                    A
                  </span>
                  <div>
                    <p className="text-brand-900 text-[9px] font-semibold">
                      Atlas launch
                    </p>
                    <p className="text-brand-700 font-mono text-[6px] tracking-[0.14em] uppercase">
                      Sprint 14
                    </p>
                  </div>
                </div>
                <span className="flex gap-1">
                  {AVATAR_TONES.map((tone) => (
                    <span key={tone} className={`h-4 w-4 ${tone}`} />
                  ))}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                {MINI_COLUMNS.map((column) => (
                  <div
                    key={column.title}
                    className="border-brand-500 bg-brand-200/70 border p-1.5"
                  >
                    <p className="text-brand-700 flex items-center gap-1 text-[7px] font-semibold">
                      <span className={`h-1 w-1 ${column.dot}`} />
                      {column.title}
                    </p>
                    <div className="mt-1.5 space-y-1">
                      {column.cards.map((card) => (
                        <div
                          key={card.title}
                          className="border-brand-500 bg-brand-100 border p-1.5"
                        >
                          <p className="text-brand-900 text-[7px] font-semibold">
                            {card.title}
                          </p>
                          <span className="mt-1 inline-block border border-indigo-600/40 px-1 py-0.5 text-[5px] font-semibold text-indigo-700">
                            {card.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="border-brand-500 bg-brand-900 absolute -top-5 -right-4 flex items-center gap-1.5 border px-2 py-1.5"
          >
            <span className="flex h-4 w-4 items-center justify-center border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
              <Check className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
            <span className="text-brand-200 text-[8px] font-semibold">
              Invite accepted
            </span>
          </div>

          <div
            aria-hidden="true"
            className="border-brand-500 bg-brand-900 absolute -bottom-4 -left-4 flex items-center gap-1.5 border px-2 py-1.5"
          >
            <span className="flex h-4 w-4 items-center justify-center border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
              <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
            <span className="text-brand-200 text-[8px] font-semibold">
              Role updated
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <p className="font-mono text-[9px] font-semibold tracking-[0.2em] text-indigo-300 uppercase">
          Workspace / 01
        </p>
        <h2 className="text-brand-100 mt-3 text-[2rem] leading-[1.1] font-semibold tracking-[-0.02em] xl:text-[2.35rem]">
          Plan the work.
          <br />
          <span className="text-indigo-300">Ship the blueprint.</span>
        </h2>

        <div className="mt-5 min-h-[42px]">
          <AnimatePresence mode="wait" initial={false}>
            <m.p
              key={lineIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="text-brand-500 max-w-sm text-[12px] leading-relaxed"
            >
              {LINES[lineIndex]}
            </m.p>
          </AnimatePresence>
        </div>

        <p className="text-brand-500 mt-8 flex items-center gap-2 font-mono text-[9px] tracking-[0.12em] uppercase">
          <ShieldCheck
            className="h-3.5 w-3.5 text-indigo-400"
            aria-hidden="true"
          />
          Role-aware by default
        </p>
      </div>
    </aside>
  );
}
