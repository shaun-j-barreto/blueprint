"use client";

import { AnimatePresence, m } from "motion/react";
import {
  CalendarRange,
  Check,
  Columns3,
  List,
  Mail,
  Minus,
  ShieldCheck,
  Sparkles,
  Table2,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import Reveal from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "./blueprint";

const VIEWS = [
  { id: "board", label: "Board", icon: Columns3 },
  { id: "list", label: "List", icon: List },
  { id: "table", label: "Table", icon: Table2 },
  { id: "timeline", label: "Timeline", icon: CalendarRange },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

const ROLES = [
  {
    id: "OWNER",
    label: "Owner",
    detail: "Full control, including transferring ownership.",
    scope: "Workspace-wide · every project",
  },
  {
    id: "ADMIN",
    label: "Admin",
    detail: "Manages members, invitations, and every project.",
    scope: "Workspace-wide · every project",
  },
  {
    id: "MEMBER",
    label: "Member",
    detail: "Creates projects and contributes where they are added.",
    scope: "Scoped to projects they join",
  },
  {
    id: "VIEWER",
    label: "Viewer",
    detail: "Reads everything they can access, changes nothing.",
    scope: "Read-only where they are added",
  },
] as const;

const ACCESS_ROWS = [
  { label: "Read every project", manager: true, viewer: true },
  { label: "Create and move tasks", manager: true, viewer: false },
  { label: "Edit project settings", manager: true, viewer: false },
  { label: "Manage project members", manager: true, viewer: false },
];

const BOARD_PREVIEW = [
  {
    title: "Backlog",
    cards: ["Map onboarding", "Audit empty states", "Draft launch brief"],
  },
  {
    title: "In progress",
    cards: ["Invite flow", "Board drag", "Polish timeline"],
  },
  { title: "Shipped", cards: ["Role permissions", "Workspace settings"] },
];

function BentoCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e11] transition-colors duration-200 hover:border-indigo-400/30 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
      {children}
    </article>
  );
}

function CardHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-lg font-semibold tracking-tight text-white">
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
          {description}
        </p>
      </div>
    </div>
  );
}

function BoardPreview() {
  return (
    <div className="grid h-full grid-cols-3 gap-2">
      {BOARD_PREVIEW.map((column) => (
        <div
          key={column.title}
          className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-2"
        >
          <p className="flex items-center gap-1.5 px-0.5 text-[10px] font-semibold text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400/70" />
            {column.title}
          </p>
          <div className="mt-2 space-y-1.5">
            {column.cards.map((card) => (
              <div
                key={card}
                className="rounded-md border border-white/[0.08] bg-[#121216] p-2"
              >
                <span className="block h-1 w-9 rounded-full bg-indigo-400/50" />
                <p className="mt-1.5 text-[10px] leading-tight font-semibold text-zinc-200">
                  {card}
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="h-1 w-6 rounded-full bg-white/10" />
                  <span className="h-3 w-3 rounded-full border border-white/10 bg-indigo-500/30" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ListPreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-2">
      {[
        "Map the onboarding journey",
        "Build the invitation flow",
        "Ship role permissions",
        "Refresh workspace settings",
      ].map((task, index) => (
        <div
          key={task}
          className="flex items-center gap-2.5 rounded-md border border-white/[0.08] bg-[#121216] px-3 py-2.5"
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
              index < 2
                ? "border-indigo-400/40 bg-indigo-500/15"
                : "border-white/10 bg-white/[0.03]"
            }`}
          >
            {index < 2 && (
              <Check className="h-2.5 w-2.5 text-indigo-300" aria-hidden="true" />
            )}
          </span>
          <span
            className={`flex-1 text-[11px] font-medium ${
              index < 2 ? "text-zinc-500 line-through" : "text-zinc-200"
            }`}
          >
            {task}
          </span>
          <span className="rounded border border-indigo-400/30 px-2 py-0.5 font-mono text-[9px] font-semibold text-indigo-300 uppercase">
            Sprint 1
          </span>
        </div>
      ))}
    </div>
  );
}

function TablePreview() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-white/[0.08]">
      <div className="grid grid-cols-[1.6fr_0.8fr_0.6fr] border-b border-white/[0.08] bg-white/[0.03] px-3 py-2 font-mono text-[9px] font-semibold tracking-[0.1em] text-zinc-500 uppercase">
        <span>Task</span>
        <span>Status</span>
        <span>Owner</span>
      </div>
      {[
        ["Onboarding journey", "In progress", "Maya"],
        ["Invitation flow", "In progress", "Noah"],
        ["Role permissions", "Shipped", "Iris"],
        ["Workspace settings", "Shipped", "Noah"],
      ].map(([task, status, owner]) => (
        <div
          key={task}
          className="grid flex-1 grid-cols-[1.6fr_0.8fr_0.6fr] items-center border-b border-white/[0.05] px-3 py-2 text-[10px] last:border-b-0"
        >
          <span className="truncate font-medium text-zinc-200">{task}</span>
          <span
            className={
              status === "Shipped"
                ? "font-medium text-indigo-300"
                : "font-medium text-zinc-400"
            }
          >
            {status}
          </span>
          <span className="text-zinc-500">{owner}</span>
        </div>
      ))}
    </div>
  );
}

function TimelinePreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      {[
        { label: "Design", start: 4, width: 34 },
        { label: "Build", start: 26, width: 48 },
        { label: "Review", start: 58, width: 30 },
        { label: "Launch", start: 78, width: 18 },
      ].map((bar) => (
        <div key={bar.label} className="flex items-center gap-2.5">
          <span className="w-12 text-right text-[10px] font-medium text-zinc-500">
            {bar.label}
          </span>
          <div className="relative h-3.5 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
            <span
              className="absolute inset-y-0 rounded-full bg-indigo-500/70"
              style={{ left: `${bar.start}%`, width: `${bar.width}%` }}
            />
          </div>
        </div>
      ))}
      <div className="mt-0.5 flex items-center justify-between border-t border-white/[0.07] pt-2 font-mono text-[8px] font-semibold tracking-[0.14em] text-zinc-600 uppercase">
        <span>Week 1</span>
        <span>Week 4</span>
        <span>Launch</span>
      </div>
    </div>
  );
}

const VIEW_PREVIEWS: Record<ViewId, ReactNode> = {
  board: <BoardPreview />,
  list: <ListPreview />,
  table: <TablePreview />,
  timeline: <TimelinePreview />,
};

export default function FeatureBento() {
  const [view, setView] = useState<ViewId>("board");
  const [role, setRole] = useState<(typeof ROLES)[number]["id"]>("OWNER");
  const [sent, setSent] = useState(false);
  const [mode, setMode] = useState<"viewer" | "manager">("manager");

  const activeRole = ROLES.find((item) => item.id === role) ?? ROLES[0];

  return (
    <section
      id="features"
      className="relative scroll-mt-24 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.06),transparent_60%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <SectionHeading
              eyebrow="Why BluePrint"
              title="Less status chasing. More shipping."
              description="A deliberately small workspace: a clear dashboard, flexible project views, and people pages that keep the team connected."
            />
          </Reveal>

          <Reveal delay={0.08}>
            <p className="flex items-center gap-2 font-mono text-[9px] font-semibold tracking-[0.18em] text-zinc-500 uppercase lg:pb-2">
              <Sparkles
                className="h-3.5 w-3.5 text-indigo-400"
                aria-hidden="true"
              />
              4 views / 4 roles / 1 source
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-6">
          <Reveal className="lg:col-span-4">
            <BentoCard>
              <div className="p-6 sm:p-7">
                <CardHeading
                  icon={Columns3}
                  title="Four views, one source of truth"
                  description="Board, list, table, and timeline all read the same tasks. Switch the lens without moving the work."
                />

                <div
                  role="group"
                  aria-label="Project views"
                  className="mt-5 inline-flex flex-wrap gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] p-1"
                >
                  {VIEWS.map(({ id, label, icon: Icon }) => {
                    const active = view === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setView(id)}
                        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:outline-none ${
                          active
                            ? "bg-indigo-500 text-white"
                            : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative mt-5 flex flex-1 flex-col overflow-hidden rounded-lg border border-white/[0.08] bg-[#0b0b0e] p-2">
                  <div className="flex items-center gap-2 px-1.5 pb-2">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                      <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                      <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    </span>
                    <div className="mx-auto flex h-6 w-full max-w-[280px] items-center justify-center rounded border border-white/10 bg-white/[0.04] font-mono text-[9px] text-zinc-500">
                      blueprint.app/projects/atlas
                    </div>
                    <span className="hidden items-center gap-1 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 font-mono text-[8px] font-semibold text-indigo-300 uppercase sm:flex">
                      <span className="h-1 w-1 rounded-full bg-indigo-400" />
                      Live
                    </span>
                  </div>

                  <div className="min-h-[248px] flex-1 overflow-hidden rounded-md border border-white/[0.06] bg-[#0e0e11] p-3">
                    <AnimatePresence mode="wait" initial={false}>
                      <m.div
                        key={view}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{
                          duration: 0.22,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="h-full"
                      >
                        {VIEW_PREVIEWS[view]}
                      </m.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </BentoCard>
          </Reveal>

          <Reveal className="lg:col-span-2" delay={0.06}>
            <BentoCard>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <CardHeading
                  icon={ShieldCheck}
                  title="Roles that fit real teams"
                  description="Owners, admins, members, and viewers each see the actions they should."
                />

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {ROLES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      aria-pressed={role === item.id}
                      className={`h-8 cursor-pointer rounded-md border px-3 text-[11px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:outline-none ${
                        role === item.id
                          ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-200"
                          : "border-white/10 bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex flex-1 flex-col rounded-lg border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex flex-1 flex-col justify-center">
                    <p className="text-sm font-semibold text-white">
                      {activeRole.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {activeRole.detail}
                    </p>

                    <div className="mt-3 flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#121216] px-2.5 py-2">
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0 text-indigo-300"
                        aria-hidden="true"
                      />
                      <p className="text-[10px] font-medium text-zinc-400">
                        {activeRole.scope}
                      </p>
                    </div>

                    <div className="mt-3 space-y-2 border-t border-white/[0.07] pt-3">
                      {[
                        "Scoped project access",
                        "Role-aware controls",
                        "Changes apply immediately",
                      ].map((item) => (
                        <p
                          key={item}
                          className="flex items-center gap-2 text-[11px] font-medium text-zinc-400"
                        >
                          <Check
                            className="h-3.5 w-3.5 text-indigo-400"
                            aria-hidden="true"
                          />
                          {item}
                        </p>
                      ))}
                    </div>
                  </div>

                  <p className="pt-4 font-mono text-[8px] font-semibold tracking-[0.16em] text-zinc-600 uppercase">
                    Checked on every route
                  </p>
                </div>
              </div>
            </BentoCard>
          </Reveal>

          <Reveal className="lg:col-span-2" delay={0.1}>
            <BentoCard>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <CardHeading
                  icon={Mail}
                  title="Invite in seconds"
                  description="Pick a role, add project access, and send one link. SMTP is optional."
                />

                <div className="mt-5 flex flex-1 flex-col justify-center rounded-lg border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex items-center gap-3 rounded-md border border-white/[0.08] bg-[#121216] p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/15 text-[10px] font-bold text-indigo-200">
                      JD
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-zinc-200">
                        jamie@studio.co
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        Member · 2 projects
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["Apollo", "Beacon"].map((project) => (
                      <span
                        key={project}
                        className="rounded border border-indigo-400/30 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-indigo-300 uppercase"
                      >
                        {project}
                      </span>
                    ))}
                  </div>

                  <Button
                    type="button"
                    onClick={() => setSent(true)}
                    className={`mt-3 h-9 w-full text-[11px] ${
                      sent ? "bg-indigo-500/20 text-indigo-200" : ""
                    }`}
                    variant={sent ? "outline" : "default"}
                  >
                    {sent ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Invitation ready
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Send invitation
                      </>
                    )}
                  </Button>

                  <p className="mt-2.5 text-[10px] leading-relaxed text-zinc-500">
                    {sent
                      ? "Email delivery is optional — the link is always ready to copy."
                      : "No SMTP? The invitation link is generated either way."}
                  </p>
                </div>
              </div>
            </BentoCard>
          </Reveal>

          <Reveal className="lg:col-span-4" delay={0.14}>
            <BentoCard>
              <div className="p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <CardHeading
                    icon={ShieldCheck}
                    title="Access that follows the work"
                    description="Project roles are checked on every route. Viewers read; managers change. Owners and admins can step in anywhere."
                  />

                  <div
                    role="group"
                    aria-label="Preview access level"
                    className="inline-flex rounded-lg border border-white/[0.08] bg-white/[0.03] p-1"
                  >
                    {(["viewer", "manager"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setMode(option)}
                        aria-pressed={mode === option}
                        className={`h-8 cursor-pointer rounded-md px-3 text-[11px] font-semibold capitalize transition-colors focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:outline-none ${
                          mode === option
                            ? "bg-indigo-500 text-white"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {ACCESS_ROWS.map((row) => {
                    const allowed =
                      mode === "manager" ? row.manager : row.viewer;

                    return (
                      <div
                        key={row.label}
                        className={`flex items-center gap-2.5 rounded-md border px-3.5 py-3 text-[11px] font-medium transition-colors ${
                          allowed
                            ? "border-indigo-400/25 bg-indigo-500/[0.08] text-indigo-200"
                            : "border-white/[0.07] bg-white/[0.02] text-zinc-500"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            allowed
                              ? "border-indigo-400/40 bg-indigo-500/20 text-indigo-200"
                              : "border-white/10 bg-white/[0.03] text-zinc-600"
                          }`}
                        >
                          {allowed ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          )}
                        </span>
                        {row.label}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 flex items-center gap-2 text-[11px] font-medium text-zinc-500">
                  <X className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                  Non-members receive a 404, not a permission hint.
                </p>
              </div>
            </BentoCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
