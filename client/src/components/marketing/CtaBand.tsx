"use client";

import { ArrowRight, Check, CheckCircle2, Square } from "lucide-react";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

const POINTS = [
  "No credit card",
  "Start with an empty workspace",
  "Invite the team when you are ready",
];

const FIRST_STEPS = [
  { label: "Name your workspace", done: true },
  { label: "Add the first project", done: true },
  { label: "Invite a teammate", done: false },
];

export default function CtaBand({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <section id="get-started" className="scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0f] px-6 py-12 shadow-[0_40px_120px_-60px_rgba(99,102,241,0.55)] sm:px-10 sm:py-16 lg:px-14 lg:py-20">
            <div
              aria-hidden="true"
              className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
            />
            <div
              aria-hidden="true"
              className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-indigo-500/20 blur-[110px]"
            />
            <div
              aria-hidden="true"
              className="absolute top-10 right-10 hidden h-20 w-20 rounded-lg border border-indigo-400/20 bg-indigo-500/[0.06] lg:block"
            />

            <div className="relative flex flex-col items-start justify-between gap-12 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-indigo-300 uppercase">
                  Start here
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-balance text-white sm:text-4xl lg:text-5xl">
                  Your first project is a few clicks away.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                  Create an account, name your first project, and invite the
                  rest of the team when you are ready. No setup call, no
                  migration, no noise.
                </p>

                <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-[11px] font-medium text-zinc-300 sm:text-xs">
                  {POINTS.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-indigo-400"
                        aria-hidden="true"
                      />
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-col gap-2.5 sm:flex-row">
                  <Button
                    asChild
                    className="group h-12 px-6 text-sm shadow-[0_18px_50px_-20px_rgba(99,102,241,0.9)]"
                  >
                    <Link href={isSignedIn ? "/home" : "/signup"}>
                      {isSignedIn ? "Open dashboard" : "Get started free"}
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 border-white/15 bg-transparent px-6 text-sm text-white hover:bg-white/[0.06]"
                  >
                    <Link href="/login">Sign in</Link>
                  </Button>
                </div>
              </div>

              <div className="relative hidden w-full max-w-[280px] lg:block">
                <div className="rounded-xl border border-white/10 bg-[#111116] p-3 shadow-[0_30px_90px_-50px_rgba(0,0,0,1)]">
                  <div className="rounded-lg border border-white/[0.08] bg-[#0e0e11] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-white">
                        Your first project
                      </p>
                      <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 font-mono text-[8px] font-semibold text-indigo-300 uppercase">
                        Active
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2.5">
                      {FIRST_STEPS.map((step) => (
                        <li
                          key={step.label}
                          className="flex items-center gap-2"
                        >
                          {step.done ? (
                            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-500/15 text-indigo-300">
                              <Check
                                className="h-2.5 w-2.5"
                                aria-hidden="true"
                              />
                            </span>
                          ) : (
                            <Square
                              className="h-4 w-4 text-zinc-600"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-[10px] font-medium ${
                              step.done
                                ? "text-zinc-500 line-through"
                                : "text-zinc-200"
                            }`}
                          >
                            {step.label}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4">
                      <div className="flex items-center justify-between font-mono text-[8px] font-semibold text-zinc-500">
                        <span>Setup</span>
                        <span>2 of 3</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full w-2/3 rounded-full bg-indigo-500" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute -right-5 -bottom-6 flex items-center gap-2 rounded-lg border border-white/10 bg-[#121216] px-3 py-2 shadow-[0_18px_40px_-24px_rgba(0,0,0,1)]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-500/15 text-indigo-300">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-semibold text-zinc-200">
                    Invitation ready
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
