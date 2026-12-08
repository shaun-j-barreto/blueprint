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
import { Button } from "@/components/ui/button";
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
  const rotateXTarget = useTransform(pointerY, [-0.5, 0.5], [4, -4]);
  const rotateYTarget = useTransform(pointerX, [-0.5, 0.5], [-5, 5]);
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
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 lg:pt-36 lg:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,rgba(99,102,241,0.22),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_65%_60%_at_50%_20%,black_10%,transparent_75%)]"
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

          <h1 className="mt-6 text-[2.7rem] leading-[0.98] font-semibold tracking-[-0.045em] text-balance text-white sm:text-6xl lg:text-[4rem]">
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
              className="mt-1 block bg-gradient-to-r from-zinc-300 via-zinc-100 to-indigo-300 bg-clip-text text-transparent"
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
            className="mt-6 max-w-xl text-[15px] leading-relaxed text-zinc-400 sm:text-base"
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
            <Button
              asChild
              className="group h-12 px-6 shadow-[0_20px_60px_-24px_rgba(99,102,241,0.95)]"
            >
              <Link href={isSignedIn ? "/home" : "/signup"}>
                {isSignedIn ? "Open your dashboard" : "Create your workspace"}
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-12 border-white/15 bg-white/[0.02] px-5 text-zinc-200 hover:bg-white/[0.06]"
            >
              <Link href="/login">Sign in</Link>
            </Button>
          </m.div>

          <m.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-zinc-500"
          >
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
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
          <div className="mb-3 flex items-center justify-between gap-3 border-b border-white/[0.08] pb-2">
            <span className="font-mono text-[9px] font-semibold tracking-[0.2em] text-zinc-500 uppercase">
              Live product / 01
            </span>
            <span className="hidden items-center gap-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-zinc-500 uppercase sm:flex">
              <MousePointerClick className="h-3 w-3" aria-hidden="true" />
              Drag · drop · add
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
