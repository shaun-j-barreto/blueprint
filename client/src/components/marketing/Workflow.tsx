"use client";

import { m, useScroll, useSpring } from "motion/react";
import {
  CalendarRange,
  Check,
  Columns3,
  Compass,
  List,
  Plus,
  Rocket,
  Route,
  Table2,
} from "lucide-react";
import { useRef } from "react";
import Reveal from "@/components/motion/Reveal";
import { SectionHeading } from "./blueprint";

const STEPS = [
  {
    number: "01",
    title: "Capture the work",
    description:
      "Drop tasks, files, and decisions into a project. Nothing lives in a thread you have to scroll back through.",
    icon: Compass,
    label: "Quick capture",
  },
  {
    number: "02",
    title: "Plan the shape",
    description:
      "Set owners, dates, and priorities. Switch between board, list, table, and timeline without duplicating anything.",
    icon: Route,
    label: "One shared plan",
  },
  {
    number: "03",
    title: "Ship with context",
    description:
      "Move work to done, keep the team in sync, and leave a trail the next project can learn from.",
    icon: Rocket,
    label: "Shipped, with history",
  },
];

const PRINCIPLES = [
  "One dataset behind every view",
  "No duplicate boards to maintain",
  "Context travels with the task",
];

const VIEW_ICONS = [Columns3, List, Table2, CalendarRange];

const TAG_BASE =
  "inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.06em] uppercase";

function CapturePreview() {
  return (
    <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
      <div className="flex items-center gap-2 rounded-md border border-white/10 bg-[#121216] px-2.5 py-2">
        <Plus
          className="h-3.5 w-3.5 shrink-0 text-indigo-400"
          aria-hidden="true"
        />
        <span className="truncate text-[11px] font-medium text-zinc-200">
          Draft the launch brief
        </span>
        <span className="ml-auto rounded border border-white/10 px-1 font-mono text-[8px] text-zinc-500">
          ⏎
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className={`${TAG_BASE} border-indigo-400/30 text-indigo-300`}>
          Design
        </span>
        <span className={`${TAG_BASE} border-white/10 text-zinc-400`}>
          High
        </span>
        <span className={`${TAG_BASE} border-white/10 text-zinc-400`}>
          Maya
        </span>
      </div>
    </div>
  );
}

function PlanPreview() {
  return (
    <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
      <div className="flex items-center justify-between gap-2 rounded-md border border-white/10 bg-[#121216] px-2 py-1.5">
        <div className="flex items-center gap-1">
          {VIEW_ICONS.map((Icon, index) => (
            <span
              key={index}
              className={`flex h-5 w-5 items-center justify-center rounded ${
                index === 3
                  ? "border border-indigo-400/30 bg-indigo-500/10 text-indigo-300"
                  : "text-zinc-500"
              }`}
            >
              <Icon className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
          ))}
        </div>
        <span className="font-mono text-[8px] tracking-[0.1em] text-zinc-500 uppercase">
          Synced
        </span>
      </div>
      <div className="mt-2.5 space-y-1.5">
        {[
          { label: "Design", start: 2, width: 32 },
          { label: "Build", start: 24, width: 44 },
          { label: "Review", start: 56, width: 26 },
        ].map((bar) => (
          <div key={bar.label} className="flex items-center gap-2">
            <span className="w-9 text-right text-[8px] font-medium text-zinc-500">
              {bar.label}
            </span>
            <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
              <span
                className="absolute inset-y-0 rounded-full bg-indigo-500/70"
                style={{ left: `${bar.start}%`, width: `${bar.width}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShipPreview() {
  return (
    <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
      <div className="flex items-center gap-2.5 rounded-md border border-white/10 bg-[#121216] p-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-500/15 text-indigo-300">
          <Check className="h-3 w-3" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold text-zinc-200">
            Role permissions
          </p>
          <p className="text-[8px] text-zinc-500">Shipped to production</p>
        </div>
        <span
          className={`${TAG_BASE} ml-auto border-indigo-400/30 text-indigo-300`}
        >
          Done
        </span>
      </div>
      <div className="mt-2.5">
        <div className="flex items-center justify-between text-[8px] font-semibold text-zinc-500">
          <span>Launch readiness</span>
          <span>100%</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full w-full rounded-full bg-indigo-500" />
        </div>
      </div>
    </div>
  );
}

const PREVIEWS = [CapturePreview, PlanPreview, ShipPreview];

export default function Workflow() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 0.85", "end 0.45"],
  });
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section id="workflow" className="relative scroll-mt-24 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.07),transparent_60%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="How it flows"
            title="From first sketch to shipped."
            description="Three moves, one workspace. BluePrint keeps the plan close to the work so the hand-offs stay small."
          />
        </Reveal>

        <div ref={trackRef} className="relative mt-16 lg:mt-20">
          <div
            aria-hidden="true"
            className="absolute top-[27px] right-[16.66%] left-[16.66%] hidden h-px bg-white/10 lg:block"
          >
            <m.div
              style={{ scaleX }}
              className="h-px origin-left bg-gradient-to-r from-indigo-500 to-indigo-300"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3 lg:gap-6">
            {STEPS.map((step, index) => {
              const Preview = PREVIEWS[index];

              return (
                <Reveal key={step.number} delay={index * 0.08}>
                  <div className="flex h-full flex-col">
                    <div className="mb-6 flex justify-center">
                      <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-[#0e0e11] font-mono text-xs font-semibold tracking-[0.08em] text-zinc-200 shadow-[0_18px_40px_-24px_rgba(0,0,0,1)]">
                        {step.number}
                      </span>
                    </div>

                    <article className="group relative flex flex-1 flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e11] p-6 transition-colors duration-200 hover:border-indigo-400/30">
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent"
                      />

                      <div className="relative flex flex-1 flex-col">
                        <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                          <step.icon className="h-5 w-5" aria-hidden="true" />
                        </span>

                        <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                          {step.description}
                        </p>

                        <div className="mt-5 flex-1">
                          <p className="mb-2 font-mono text-[8px] font-semibold tracking-[0.16em] text-zinc-500 uppercase">
                            {step.label}
                          </p>
                          <Preview />
                        </div>
                      </div>
                    </article>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        <Reveal delay={0.12}>
          <ul className="mt-14 grid gap-3 border-t border-white/[0.07] pt-8 sm:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <li
                key={principle}
                className="flex items-center justify-center gap-2 text-center text-xs font-medium text-zinc-400"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/10 text-indigo-300">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                {principle}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
