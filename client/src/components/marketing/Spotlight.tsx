"use client";

import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  CalendarRange,
  Check,
  Columns3,
  Gauge,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useRef } from "react";
import Reveal from "@/components/motion/Reveal";
import { SectionHeading } from "./blueprint";

const BENEFITS = [
  {
    icon: Gauge,
    title: "One glance, real answers",
    text: "Overdue, in review, and next up are surfaced before anyone has to ask.",
  },
  {
    icon: ShieldCheck,
    title: "Permissions built in",
    text: "Every panel respects workspace and project roles — no hidden side doors.",
  },
  {
    icon: Search,
    title: "Search that respects access",
    text: "People stay workspace-wide; projects and tasks stay scoped to the caller.",
  },
];

const SUMMARY_STATS = [
  { label: "Projects", value: "12", icon: LayoutDashboard },
  { label: "Open", value: "38", icon: Columns3 },
  { label: "Overdue", value: "3", icon: CalendarRange },
  { label: "Shipped", value: "21", icon: Check },
];

const ATTENTION_ROWS = [
  { title: "Finalise launch brief", project: "Atlas", due: "Today" },
  { title: "Review invite flow", project: "Atlas", due: "Tomorrow" },
  { title: "Ship role permissions", project: "Apollo", due: "Friday" },
];

const WEEK = [
  { day: "M", height: 42 },
  { day: "T", height: 64 },
  { day: "W", height: 38 },
  { day: "T", height: 78 },
  { day: "F", height: 56 },
  { day: "S", height: 26 },
  { day: "S", height: 18 },
];

const SIDEBAR = [
  { icon: LayoutDashboard, active: true },
  { icon: Columns3, active: false },
  { icon: CalendarRange, active: false },
  { icon: Users, active: false },
  { icon: Settings, active: false },
];

function DashboardMock() {
  return (
    <div className="relative rounded-xl border border-white/10 bg-white/[0.03] p-2.5 shadow-[0_40px_120px_-60px_rgba(0,0,0,1)]">
      <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0b0b0e]">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0e0e11] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-[10px] font-black text-[#08080a]">
              B
            </span>
            <div>
              <p className="text-[10px] leading-tight font-semibold text-zinc-100">
                Atlas workspace
              </p>
              <p className="text-[8px] text-zinc-500">Sprint overview</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden h-6 w-32 items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 text-[8px] text-zinc-500 sm:flex">
              <Search className="h-2.5 w-2.5" aria-hidden="true" />
              Search…
            </span>
            <span className="flex gap-1">
              {[0, 1, 2].map((index) => (
                <span
                  key={index}
                  className="h-5 w-5 rounded-full border border-[#0b0b0e] bg-indigo-500/80"
                />
              ))}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-[42px_1fr] sm:grid-cols-[48px_1fr]">
          <div className="flex flex-col items-center gap-2 border-r border-white/[0.06] bg-[#0a0a0d] py-4">
            {SIDEBAR.map(({ icon: Icon, active }, index) => (
              <span
                key={index}
                className={`flex h-7 w-7 items-center justify-center rounded-md ${
                  active
                    ? "bg-indigo-500/15 text-indigo-300"
                    : "text-zinc-600"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            ))}
          </div>

          <div className="p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[7px] font-semibold tracking-[0.16em] text-zinc-500 uppercase">
                  Monday · Sprint 4
                </p>
                <p className="mt-0.5 text-sm font-semibold text-zinc-100">
                  Good morning, Maya
                </p>
              </div>
              <span className="flex items-center gap-1 rounded-md bg-indigo-500 px-2 py-1 text-[8px] font-semibold text-white">
                <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                New task
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SUMMARY_STATS.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-md border border-white/[0.08] bg-[#0e0e11] p-2.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[7px] font-semibold tracking-wide text-zinc-500 uppercase">
                      {label}
                    </p>
                    <span className="flex h-4 w-4 items-center justify-center text-indigo-300">
                      <Icon className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-1 text-lg font-semibold text-zinc-100 tabular-nums">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-2 grid gap-2 sm:grid-cols-[1.35fr_1fr]">
              <div className="rounded-md border border-white/[0.08] bg-[#0e0e11] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[8px] font-semibold tracking-wide text-zinc-500 uppercase">
                    Needs attention
                  </p>
                  <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-1.5 py-0.5 text-[7px] font-semibold text-indigo-300">
                    3 open
                  </span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {ATTENTION_ROWS.map((row) => (
                    <li
                      key={row.title}
                      className="flex items-center gap-2 rounded border border-white/[0.06] bg-white/[0.02] px-2 py-1.5"
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[9px] font-semibold text-zinc-200">
                          {row.title}
                        </p>
                        <p className="text-[7px] text-zinc-500">
                          {row.project}
                        </p>
                      </div>
                      <span className="rounded border border-white/10 px-1.5 py-0.5 text-[6px] font-semibold text-zinc-400">
                        {row.due}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-md border border-white/[0.08] bg-[#0e0e11] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[8px] font-semibold tracking-wide text-zinc-500 uppercase">
                    This week
                  </p>
                  <span className="text-[7px] font-medium text-indigo-300">
                    On track
                  </span>
                </div>
                <div className="mt-3 flex h-[86px] items-end justify-between gap-1.5">
                  {WEEK.map((bar, index) => (
                    <div
                      key={index}
                      className="flex w-full flex-col items-center gap-1"
                    >
                      <span
                        className={`w-full rounded-t-sm ${
                          index === 3 ? "bg-indigo-500" : "bg-indigo-500/25"
                        }`}
                        style={{ height: `${bar.height}px` }}
                      />
                      <span className="text-[6px] font-medium text-zinc-600">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#0e0e11] px-3 py-2">
              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-500/15 text-indigo-300">
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
              <p className="truncate text-[8px] font-medium text-zinc-400">
                Role permissions shipped
              </p>
              <span className="ml-auto shrink-0 text-[7px] text-zinc-600">
                2h ago
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const parallax = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <section id="product" className="relative scroll-mt-24 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_left,rgba(99,102,241,0.08),transparent_60%)]"
      />

      <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-4 py-24 sm:px-6 lg:grid-cols-[0.88fr_1.12fr] lg:items-center lg:gap-16 lg:py-32">
        <div>
          <Reveal>
            <SectionHeading
              eyebrow="The command centre"
              title={
                <>
                  Every project.
                  <br />
                  <span className="bg-gradient-to-r from-indigo-300 to-indigo-500 bg-clip-text text-transparent">
                    One clear picture.
                  </span>
                </>
              }
              description="The dashboard answers the questions you would otherwise ask in chat: what is overdue, what is in review, and what needs attention today."
            />
          </Reveal>

          <div className="mt-9 space-y-3">
            {BENEFITS.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={0.08 + index * 0.06}>
                <div className="flex items-start gap-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 transition-colors hover:border-indigo-400/30 hover:bg-white/[0.04]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">
                      {title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {text}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.26}>
            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-7">
              {[
                ["4", "project views"],
                ["4", "workspace roles"],
                ["1", "source of truth"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="text-3xl font-semibold tracking-tight text-zinc-100 tabular-nums">
                    {value}
                  </p>
                  <p className="mt-1 font-mono text-[9px] tracking-[0.14em] text-zinc-500 uppercase">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <m.div
          ref={ref}
          style={{ y: reduceMotion ? 0 : parallax }}
          className="relative"
        >
          <p className="relative mb-2 flex items-center justify-end gap-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-zinc-500 uppercase">
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-indigo-400" />
            Illustrative workspace
          </p>

          <DashboardMock />

          <div className="absolute -top-3 -left-4 hidden items-center gap-2 rounded-lg border border-white/10 bg-[#0e0e11] px-3 py-2 shadow-[0_18px_40px_-24px_rgba(0,0,0,1)] sm:flex lg:-left-6">
            <span className="h-2 w-2 rounded-full bg-indigo-400" />
            <span className="text-[10px] font-semibold text-zinc-300">
              Updated just now
            </span>
          </div>

          <div className="absolute -right-3 -bottom-5 hidden items-center gap-2 rounded-lg border border-white/10 bg-[#0e0e11] px-3 py-2 shadow-[0_18px_40px_-24px_rgba(0,0,0,1)] sm:flex lg:-right-5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-300">
              <Gauge className="h-3 w-3" aria-hidden="true" />
            </span>
            <span className="text-[10px] font-semibold text-zinc-300">
              3 tasks need you
            </span>
          </div>
        </m.div>
      </div>
    </section>
  );
}
