"use client";

import { m } from "motion/react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { EASE } from "@/components/motion/ease";
import MotionProvider from "@/components/motion/MotionProvider";
import { BrandMark } from "@/components/marketing/blueprint";
import AuthAside from "./AuthAside";

export default function AuthScreen({
  children,
  width = "md",
}: {
  children: ReactNode;
  width?: "md" | "lg";
}) {
  return (
    <MotionProvider>
      <div className="surface-dark grid min-h-screen bg-background text-foreground lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <AuthAside />

        <div className="relative flex min-h-screen flex-col overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.12),transparent_55%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_70%)]"
          />

          <header className="relative flex items-center justify-between px-5 py-5 sm:px-8 lg:hidden">
            <Link
              href="/"
              aria-label="BluePrint home"
              className="rounded-md focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:outline-none"
            >
              <BrandMark />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back home
            </Link>
          </header>

          <div className="relative hidden justify-end px-8 pt-6 lg:flex">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:outline-none"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to home
            </Link>
          </div>

          <main className="relative flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
            <m.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
              className={`w-full ${width === "lg" ? "max-w-lg" : "max-w-[430px]"}`}
            >
              {children}
            </m.div>
          </main>

          <footer className="relative px-6 pb-6 text-center text-[10px] text-zinc-600">
            <p>
              BluePrint keeps projects, tasks, and your team in one shared
              workspace.
            </p>
          </footer>
        </div>
      </div>
    </MotionProvider>
  );
}
