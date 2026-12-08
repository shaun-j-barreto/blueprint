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
    dot: "bg-indigo-400",
    cards: [
      { title: "Invite flow", tag: "Engineering" },
      { title: "Board polish", tag: "Design" },
    ],
  },
  {
    title: "Shipped",
    dot: "bg-indigo-300",
    cards: [
      { title: "Roles & access", tag: "Engineering" },
      { title: "Settings", tag: "Design" },
    ],
  },
];

const AVATAR_TONES = [
  "bg-indigo-500",
  "bg-indigo-600",
  "bg-zinc-600",
];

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
      className="relative hidden min-h-screen overflow-hidden border-r border-white/[0.07] bg-[#0a0a0d] lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.16),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_70%)]"
      />

      <div className="relative z-10">
        <BrandMark />
      </div>

      <div className="relative z-10 my-8 px-4">
        <div className="relative mx-auto max-w-sm">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 shadow-[0_40px_120px_-60px_rgba(0,0,0,1)]">
            <div className="rounded-lg border border-white/[0.08] bg-[#0e0e11] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white text-[8px] font-black text-[#08080a]">
                    A
                  </span>
                  <div>
                    <p className="text-[9px] font-semibold text-zinc-100">
                      Atlas launch
                    </p>
                    <p className="font-mono text-[6px] tracking-[0.14em] text-zinc-500 uppercase">
                      Sprint 14
                    </p>
                  </div>
                </div>
                <span className="flex -space-x-1">
                  {AVATAR_TONES.map((tone, index) => (
                    <span
                      key={index}
                      className={`h-4 w-4 rounded-full border border-[#0e0e11] ${tone}`}
                    />
                  ))}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                {MINI_COLUMNS.map((column) => (
                  <div
                    key={column.title}
                    className="rounded-md border border-white/[0.07] bg-white/[0.02] p-1.5"
                  >
                    <p className="flex items-center gap-1 text-[7px] font-semibold text-zinc-400">
                      <span className={`h-1 w-1 rounded-full ${column.dot}`} />
                      {column.title}
                    </p>
                    <div className="mt-1.5 space-y-1">
                      {column.cards.map((card) => (
                        <div
                          key={card.title}
                          className="rounded border border-white/[0.08] bg-[#121216] p-1.5"
                        >
                          <p className="text-[7px] font-semibold text-zinc-200">
                            {card.title}
                          </p>
                          <span className="mt-1 inline-block rounded border border-indigo-400/30 px-1 py-0.5 text-[5px] font-semibold text-indigo-300">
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
            className="absolute -top-5 -right-4 flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#121216] px-2 py-1.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,1)]"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-500/15 text-indigo-300">
              <Check className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
            <span className="text-[8px] font-semibold text-zinc-200">
              Invite accepted
            </span>
          </div>

          <div
            aria-hidden="true"
            className="absolute -bottom-4 -left-4 flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#121216] px-2 py-1.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,1)]"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-500/15 text-indigo-300">
              <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
            <span className="text-[8px] font-semibold text-zinc-200">
              Role updated
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <p className="font-mono text-[9px] font-semibold tracking-[0.2em] text-indigo-300 uppercase">
          Workspace / 01
        </p>
        <h2 className="mt-3 text-[2rem] leading-[1.1] font-semibold tracking-[-0.02em] text-white xl:text-[2.35rem]">
          Plan the work.
          <br />
          <span className="bg-gradient-to-r from-indigo-300 to-indigo-500 bg-clip-text text-transparent">
            Ship the blueprint.
          </span>
        </h2>

        <div className="mt-5 min-h-[42px]">
          <AnimatePresence mode="wait" initial={false}>
            <m.p
              key={lineIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-sm text-[12px] leading-relaxed text-zinc-400"
            >
              {LINES[lineIndex]}
            </m.p>
          </AnimatePresence>
        </div>

        <p className="mt-8 flex items-center gap-2 font-mono text-[9px] tracking-[0.12em] text-zinc-500 uppercase">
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
