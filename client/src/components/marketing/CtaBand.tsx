"use client";

import { ArrowRight, Check, CheckCircle2, Square } from "lucide-react";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";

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
    <section id="get-started" className="scroll-mt-24 bg-brand-100 py-24 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden border border-brand-900 bg-brand-900 px-6 py-12 shadow-[6px_6px_0_0_var(--bp-shadow-hard)] sm:px-10 sm:py-16 lg:px-14 lg:py-20">
            <div
              aria-hidden="true"
              className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:44px_44px]"
            />
            <div
              aria-hidden="true"
              className="absolute top-0 right-0 hidden h-full w-1/3 border-l border-brand-600/30 bg-indigo-600/[0.12] lg:block"
            />
            <div
              aria-hidden="true"
              className="absolute top-10 right-10 hidden h-20 w-20 border border-indigo-400/25 lg:block"
            />

            <div className="relative flex flex-col items-start justify-between gap-12 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-indigo-300 uppercase">
                  Start here
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-balance text-brand-100 sm:text-4xl lg:text-5xl">
                  Your first project is a few clicks away.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-brand-500 sm:text-base">
                  Create an account, name your first project, and invite the
                  rest of the team when you are ready. No setup call, no
                  migration, no noise.
                </p>

                <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-[11px] font-medium text-brand-100/85 sm:text-xs">
                  {POINTS.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-400"
                        aria-hidden="true"
                      />
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href={isSignedIn ? "/home" : "/signup"}
                    className="group inline-flex h-12 items-center justify-center gap-2 border border-brand-100 bg-brand-100 px-6 text-sm font-semibold text-brand-900 transition-colors hover:border-indigo-400 hover:bg-indigo-500 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    {isSignedIn ? "Open dashboard" : "Get started free"}
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex h-12 items-center justify-center border border-brand-600 px-6 text-sm font-semibold text-brand-100 transition-colors hover:border-brand-100 focus-visible:ring-2 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    Sign in
                  </Link>
                </div>
              </div>

              <div className="relative hidden w-full max-w-[280px] lg:block">
                <div className="relative border border-brand-900 bg-brand-100 p-3 shadow-[6px_6px_0_0_rgba(0,0,0,0.55)]">
                  <div className="border border-brand-500 bg-brand-100 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-brand-900">
                        Your first project
                      </p>
                      <span className="border border-emerald-600 px-2 py-0.5 font-mono text-[8px] font-semibold text-emerald-700 uppercase">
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
                            <span className="flex h-4 w-4 items-center justify-center border border-emerald-600 bg-emerald-50 text-emerald-700">
                              <Check
                                className="h-2.5 w-2.5"
                                aria-hidden="true"
                              />
                            </span>
                          ) : (
                            <Square
                              className="h-4 w-4 text-brand-500"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-[10px] font-medium ${
                              step.done
                                ? "text-brand-700 line-through"
                                : "text-brand-900"
                            }`}
                          >
                            {step.label}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4">
                      <div className="flex items-center justify-between font-mono text-[8px] font-semibold text-brand-700">
                        <span>Setup</span>
                        <span>2 of 3</span>
                      </div>
                      <div className="mt-1.5 h-1.5 bg-brand-400">
                        <div className="h-full w-2/3 bg-indigo-600" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute -right-5 -bottom-6 flex items-center gap-2 border border-brand-900 bg-brand-100 px-3 py-2">
                  <span className="flex h-5 w-5 items-center justify-center border border-emerald-600 bg-emerald-50 text-emerald-700">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-semibold text-brand-900">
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
