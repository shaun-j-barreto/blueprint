"use client";

import {
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  MousePointerClick,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { EASE } from "@/components/motion/ease";
import { Eyebrow } from "./blueprint";
import KanbanDemo from "./KanbanDemo";

const HEADLINE_ONE = ["Plan", "the", "work."];
const HEADLINE_TWO = ["Ship", "the", "blueprint."];

const headlineContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.12 },
  },
};

const headlineWord: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: EASE },
  },
};

const TRUST = [
  { icon: CheckCircle2, label: "Free to start" },
  { icon: ShieldCheck, label: "Role-aware by default" },
  { icon: CheckCircle2, label: "No credit card" },
];

export default function Hero({ isSignedIn }: { isSignedIn: boolean }) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateXTarget = useTransform(pointerY, [-0.5, 0.5], [3, -3]);
  const rotateYTarget = useTransform(pointerX, [-0.5, 0.5], [-4, 4]);
  const rotateX = useSpring(rotateXTarget, {
    stiffness: 120,
    damping: 18,
    mass: 0.6,
  });
  const rotateY = useSpring(rotateYTarget, {
    stiffness: 120,
    damping: 18,
    mass: 0.6,
  });

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(
      (event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5,
    );
    pointerY.set(
      (event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5,
    );
  };

  const resetTilt = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section className="relative overflow-hidden border-b border-brand-500 pt-28 pb-16 sm:pt-32 lg:pt-36 lg:pb-24">
      <div
        aria-hidden="true"
        className="blueprint-grid blueprint-fade absolute inset-0 opacity-70"
      />

      {/* Flat geometric framing replaces the old blurred blobs. */}
      <div
        aria-hidden="true"
        className="absolute top-24 right-0 hidden h-72 w-40 border-y border-l border-indigo-600/20 bg-indigo-600/[0.04] lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute right-40 bottom-16 hidden h-24 w-24 bg-indigo-600/[0.06] lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-6 hidden w-px bg-brand-500/40 xl:block"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.02fr_1.08fr] lg:gap-14">
        <div className="min-w-0">
          <m.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <Eyebrow>Built for small product teams</Eyebrow>
          </m.div>

          <h1 className="mt-5 text-[2.7rem] leading-[0.98] font-semibold tracking-[-0.04em] text-brand-900 sm:text-6xl lg:text-[4rem]">
            <m.span
              variants={headlineContainer}
              initial="hidden"
              animate="visible"
              className="block"
            >
              {HEADLINE_ONE.map((word, index) => (
                <Fragment key={word}>
                  <m.span variants={headlineWord} className="inline-block">
                    {word}
                  </m.span>
                  {index < HEADLINE_ONE.length - 1 ? " " : null}
                </Fragment>
              ))}
            </m.span>
            <m.span
              variants={headlineContainer}
              initial="hidden"
              animate="visible"
              className="mt-1 block text-indigo-700"
            >
              {HEADLINE_TWO.map((word, index) => (
                <Fragment key={word}>
                  <m.span variants={headlineWord} className="inline-block">
                    {word}
                  </m.span>
                  {index < HEADLINE_TWO.length - 1 ? " " : null}
                </Fragment>
              ))}
            </m.span>
          </h1>

          <m.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6, ease: EASE }}
            className="mt-6 max-w-xl text-[15px] leading-relaxed text-brand-700 sm:text-base"
          >
            BluePrint keeps projects, tasks, and people in one shared workspace.
            Board, list, table, and timeline views stay in sync — so you always
            know what is moving, what is blocked, and what comes next.
          </m.p>

          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.6, ease: EASE }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              href={isSignedIn ? "/home" : "/signup"}
              className="bp-btn bp-btn-primary group h-12 px-6"
            >
              {isSignedIn ? "Open your dashboard" : "Create your workspace"}
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/login"
              className="bp-btn bp-btn-secondary h-12 px-5"
            >
              Sign in
            </Link>
          </m.div>

          <m.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-brand-700"
          >
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5">
                <Icon
                  className="h-3.5 w-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                {label}
              </li>
            ))}
          </m.ul>
        </div>

        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          className="relative min-w-0 lg:pl-2"
        >
          <div className="mb-3 flex items-center justify-between gap-3 border-b border-brand-500 pb-2">
            <span className="text-brand-700 font-mono text-[9px] font-semibold tracking-[0.2em] uppercase">
              Live product / 01
            </span>
            <span className="hidden items-center gap-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-brand-700 uppercase sm:flex">
              <MousePointerClick className="h-3 w-3" aria-hidden="true" />
              Drag · drop · add
            </span>
          </div>

          <div
            aria-hidden="true"
            className="absolute -top-3 -left-3 z-10 hidden items-center gap-2 border border-brand-900 bg-brand-100 px-2.5 py-1.5 sm:flex lg:-left-6"
          >
            <span className="flex gap-0.5">
              <span className="h-4 w-4 bg-indigo-600" />
              <span className="h-4 w-4 bg-amber-500" />
              <span className="h-4 w-4 bg-emerald-600" />
            </span>
            <span className="text-[10px] font-semibold text-brand-800">
              3 teammates online
            </span>
          </div>

          <div
            aria-hidden="true"
            className="absolute -right-2 -bottom-4 z-10 hidden items-center gap-2 border border-brand-900 bg-brand-100 px-2.5 py-1.5 sm:flex lg:-right-5"
          >
            <span className="h-2 w-2 bg-emerald-600" />
            <span className="text-[10px] font-semibold text-brand-800">
              Synced just now
            </span>
          </div>

          <m.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.28, duration: 0.85, ease: EASE }}
          >
            <m.div
              style={{ rotateX, rotateY, transformPerspective: 1200 }}
              className="relative"
            >
              <KanbanDemo />
            </m.div>
          </m.div>
        </div>
      </div>
    </section>
  );
}
