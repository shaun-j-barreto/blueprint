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
  {
    label: "Projects",
    value: "12",
    icon: LayoutDashboard,
    tone: "text-indigo-600",
    valueTone: "text-brand-900",
  },
  {
    label: "Open",
    value: "38",
    icon: Columns3,
    tone: "text-sky-600",
    valueTone: "text-brand-900",
  },
  {
    label: "Overdue",
    value: "3",
    icon: CalendarRange,
    tone: "text-rose-600",
    valueTone: "text-rose-600",
  },
  {
    label: "Shipped",
    value: "21",
    icon: Check,
    tone: "text-emerald-600",
    valueTone: "text-brand-900",
  },
];

const ATTENTION_ROWS = [
  {
    title: "Finalise launch brief",
    project: "Atlas",
    due: "Today",
    tone: "border-rose-600/40 text-rose-700",
    dot: "bg-rose-500",
  },
  {
    title: "Review invite flow",
    project: "Atlas",
    due: "Tomorrow",
    tone: "border-amber-600/40 text-amber-700",
    dot: "bg-amber-500",
  },
  {
    title: "Ship role permissions",
    project: "Apollo",
    due: "Friday",
    tone: "border-sky-600/40 text-sky-700",
    dot: "bg-sky-500",
  },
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

const AVATAR_TONES = ["bg-indigo-600", "bg-amber-600", "bg-emerald-600"];

function DashboardMock() {
  return (
    <div className="relative border border-brand-600/50 bg-white/[0.04] p-2.5">
      <div className="overflow-hidden border border-brand-500 bg-brand-100">
        <div className="flex items-center justify-between gap-3 border-b border-brand-500 bg-brand-100 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center bg-brand-900 text-[10px] font-black text-brand-100">
              B
            </span>
            <div>
              <p className="text-[10px] leading-tight font-semibold text-brand-900">
                Atlas workspace
              </p>
              <p className="text-[8px] text-brand-700">Sprint overview</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden h-6 w-32 items-center gap-1.5 border border-brand-500 bg-brand-200 px-2 text-[8px] text-brand-700 sm:flex">
              <Search className="h-2.5 w-2.5" aria-hidden="true" />
              Search…
            </span>
            <span className="flex gap-1">
              {AVATAR_TONES.map((tone) => (
                <span key={tone} className={`h-5 w-5 ${tone}`} />
              ))}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-[42px_1fr] sm:grid-cols-[48px_1fr]">
          <div className="flex flex-col items-center gap-2 border-r border-brand-500 bg-brand-200 py-4">
            {SIDEBAR.map(({ icon: Icon, active }, index) => (
              <span
                key={index}
                className={`flex h-7 w-7 items-center justify-center ${
                  active
                    ? "bg-brand-900 text-brand-100"
                    : "text-brand-600"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            ))}
          </div>

          <div className="p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[7px] font-semibold tracking-[0.16em] text-brand-700 uppercase">
                  Monday · Sprint 4
                </p>
                <p className="mt-0.5 text-sm font-semibold text-brand-900">
                  Good morning, Maya
                </p>
              </div>
              <span className="flex items-center gap-1 bg-brand-900 px-2 py-1 text-[8px] font-semibold text-brand-100">
                <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                New task
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SUMMARY_STATS.map(
                ({ label, value, icon: Icon, tone, valueTone }) => (
                  <div
                    key={label}
                    className="border border-brand-500 bg-brand-100 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-[7px] font-semibold tracking-wide text-brand-700 uppercase">
                        {label}
                      </p>
                      <span
                        className={`flex h-4 w-4 items-center justify-center ${tone}`}
                      >
                        <Icon className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-lg font-semibold tabular-nums ${valueTone}`}
                    >
                      {value}
                    </p>
                  </div>
                ),
              )}
            </div>

            <div className="mt-2 grid gap-2 sm:grid-cols-[1.35fr_1fr]">
              <div className="border border-brand-500 bg-brand-100 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[8px] font-semibold tracking-wide text-brand-700 uppercase">
                    Needs attention
                  </p>
                  <span className="border border-rose-600/40 px-1.5 py-0.5 text-[7px] font-semibold text-rose-700">
                    3 open
                  </span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {ATTENTION_ROWS.map((row) => (
                    <li
                      key={row.title}
                      className="flex items-center gap-2 border border-brand-500/60 bg-brand-200/60 px-2 py-1.5"
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 ${row.dot}`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[9px] font-semibold text-brand-900">
                          {row.title}
                        </p>
                        <p className="text-[7px] text-brand-700">
                          {row.project}
                        </p>
                      </div>
                      <span
                        className={`border px-1.5 py-0.5 text-[6px] font-semibold ${row.tone}`}
                      >
                        {row.due}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-brand-500 bg-brand-100 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[8px] font-semibold tracking-wide text-brand-700 uppercase">
                    This week
                  </p>
                  <span className="text-[7px] font-medium text-emerald-700">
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
                        className={`w-full ${
                          index === 3 ? "bg-indigo-600" : "bg-indigo-200"
                        }`}
                        style={{ height: `${bar.height}px` }}
                      />
                      <span className="text-[6px] font-medium text-brand-700">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2 border border-brand-500 bg-brand-100 px-3 py-2">
              <span className="flex h-4 w-4 items-center justify-center border border-emerald-600 text-emerald-700">
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
              <p className="truncate text-[8px] font-medium text-brand-700">
                Role permissions shipped
              </p>
              <span className="ml-auto shrink-0 text-[7px] text-brand-600">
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
    <section
      id="product"
      className="relative scroll-mt-24 overflow-hidden bg-brand-900"
    >
      <div
        aria-hidden="true"
        className="blueprint-grid-dark absolute inset-0 opacity-45"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 hidden h-48 w-28 border-b border-l border-brand-600/40 bg-indigo-500/[0.08] lg:block"
      />

      <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-4 py-24 sm:px-6 lg:grid-cols-[0.88fr_1.12fr] lg:items-center lg:gap-16 lg:py-32">
        <div>
          <Reveal>
            <SectionHeading
              tone="dark"
              eyebrow="The command centre"
              title={
                <>
                  Every project.
                  <br />
                  <span className="text-indigo-300">One clear picture.</span>
                </>
              }
              description="The dashboard answers the questions you would otherwise ask in chat: what is overdue, what is in review, and what needs attention today."
            />
          </Reveal>

          <div className="mt-9 space-y-3">
            {BENEFITS.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={0.08 + index * 0.06}>
                <div className="flex items-start gap-4 border border-brand-600/50 bg-white/[0.03] p-4 transition-colors hover:border-indigo-400/50 hover:bg-white/[0.06]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-indigo-400/30 bg-indigo-500/10 text-indigo-200">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-brand-100">
                      {title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-brand-500">
                      {text}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.26}>
            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-brand-600/40 pt-7">
              {[
                ["4", "project views"],
                ["4", "workspace roles"],
                ["1", "source of truth"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="text-3xl font-semibold tracking-tight text-brand-100 tabular-nums">
                    {value}
                  </p>
                  <p className="mt-1 font-mono text-[9px] tracking-[0.14em] text-brand-500 uppercase">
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
          <p className="relative mb-2 flex items-center justify-end gap-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-brand-500 uppercase">
            <span
              aria-hidden="true"
              className="h-1 w-1 bg-indigo-400"
            />
            Illustrative workspace
          </p>

          <DashboardMock />

          <div className="absolute -top-3 -left-4 hidden items-center gap-2 border border-brand-500 bg-brand-900 px-3 py-2 sm:flex lg:-left-6">
            <span className="h-2 w-2 bg-emerald-500" />
            <span className="text-[10px] font-semibold text-brand-200">
              Updated just now
            </span>
          </div>

          <div className="absolute -right-3 -bottom-5 hidden items-center gap-2 border border-rose-400/30 bg-brand-900 px-3 py-2 sm:flex lg:-right-5">
            <span className="flex h-5 w-5 items-center justify-center bg-rose-500/15 text-rose-400">
              <Gauge className="h-3 w-3" aria-hidden="true" />
            </span>
            <span className="text-[10px] font-semibold text-brand-200">
              3 tasks need you
            </span>
          </div>
        </m.div>
      </div>
    </section>
  );
}
