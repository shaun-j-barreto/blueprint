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
import { SectionHeading } from "./blueprint";

const VIEWS = [
  { id: "board", label: "Board", icon: Columns3 },
  { id: "list", label: "List", icon: List },
  { id: "table", label: "Table", icon: Table2 },
  { id: "timeline", label: "Timeline", icon: CalendarRange },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];
type Accent = "indigo" | "sky" | "emerald" | "amber";

const ACCENT_BAR: Record<Accent, string> = {
  indigo: "bg-indigo-600",
  sky: "bg-sky-600",
  emerald: "bg-emerald-600",
  amber: "bg-amber-500",
};

const ACCENT_ICON: Record<Accent, string> = {
  indigo: "border-indigo-600/25 bg-indigo-600/[0.06] text-indigo-700",
  sky: "border-sky-600/25 bg-sky-600/[0.06] text-sky-700",
  emerald: "border-emerald-600/25 bg-emerald-600/[0.06] text-emerald-700",
  amber: "border-amber-600/25 bg-amber-600/[0.06] text-amber-700",
};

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
    dot: "bg-brand-600",
    cards: ["Map onboarding", "Audit empty states", "Draft launch brief"],
  },
  {
    title: "In progress",
    dot: "bg-amber-500",
    cards: ["Invite flow", "Board drag", "Polish timeline"],
  },
  {
    title: "Shipped",
    dot: "bg-emerald-600",
    cards: ["Role permissions", "Workspace settings"],
  },
];

function BentoCard({
  children,
  className = "",
  accent = "indigo",
}: {
  children: ReactNode;
  className?: string;
  accent?: Accent;
}) {
  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden border border-brand-500 bg-brand-100 transition-colors duration-200 hover:border-brand-900 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-0.5 ${ACCENT_BAR[accent]}`}
      />
      {children}
    </article>
  );
}

function CardHeading({
  icon: Icon,
  title,
  description,
  accent = "indigo",
}: {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
  accent?: Accent;
}) {
  return (
    <div className="flex items-start gap-4">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center border ${ACCENT_ICON[accent]}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-lg font-semibold tracking-tight text-brand-900">
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-brand-700">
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
          className="border border-brand-500 bg-brand-200/70 p-2"
        >
          <p className="flex items-center gap-1.5 px-0.5 text-[10px] font-semibold text-brand-700">
            <span className={`h-1.5 w-1.5 ${column.dot}`} />
            {column.title}
          </p>
          <div className="mt-2 space-y-1.5">
            {column.cards.map((card) => (
              <div
                key={card}
                className="border border-brand-500 bg-brand-100 p-2"
              >
                <span className="block h-1 w-9 bg-indigo-300" />
                <p className="mt-1.5 text-[10px] leading-tight font-semibold text-brand-800">
                  {card}
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="h-1 w-6 bg-brand-500" />
                  <span className="h-3 w-3 border border-brand-500 bg-indigo-600/20" />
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
          className="flex items-center gap-2.5 border border-brand-500 bg-brand-100 px-3 py-2.5"
        >
          <span
            className={`flex h-4 w-4 items-center justify-center border ${
              index < 2
                ? "border-emerald-600 bg-emerald-50"
                : "border-brand-500 bg-brand-200"
            }`}
          >
            {index < 2 && (
              <Check
                className="h-2.5 w-2.5 text-emerald-700"
                aria-hidden="true"
              />
            )}
          </span>
          <span
            className={`flex-1 text-[11px] font-medium ${
              index < 2 ? "text-brand-700 line-through" : "text-brand-900"
            }`}
          >
            {task}
          </span>
          <span className="border border-indigo-600/30 px-2 py-0.5 font-mono text-[9px] font-semibold text-indigo-700 uppercase">
            Sprint 1
          </span>
        </div>
      ))}
    </div>
  );
}

function TablePreview() {
  return (
    <div className="flex h-full flex-col overflow-hidden border border-brand-500 bg-brand-100">
      <div className="grid grid-cols-[1.6fr_0.8fr_0.6fr] border-b border-brand-500 bg-brand-200 px-3 py-2 font-mono text-[9px] font-semibold tracking-[0.1em] text-brand-700 uppercase">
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
          className="grid flex-1 grid-cols-[1.6fr_0.8fr_0.6fr] items-center border-b border-brand-500/50 px-3 py-2 text-[10px] last:border-b-0"
        >
          <span className="truncate font-medium text-brand-900">{task}</span>
          <span
            className={
              status === "Shipped"
                ? "font-medium text-emerald-700"
                : "font-medium text-amber-700"
            }
          >
            {status}
          </span>
          <span className="text-brand-700">{owner}</span>
        </div>
      ))}
    </div>
  );
}

function TimelinePreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      {[
        { label: "Design", start: 4, width: 34, tone: "bg-indigo-600" },
        { label: "Build", start: 26, width: 48, tone: "bg-sky-600" },
        { label: "Review", start: 58, width: 30, tone: "bg-amber-500" },
        { label: "Launch", start: 78, width: 18, tone: "bg-emerald-600" },
      ].map((bar) => (
        <div key={bar.label} className="flex items-center gap-2.5">
          <span className="w-12 text-right text-[10px] font-medium text-brand-700">
            {bar.label}
          </span>
          <div className="relative h-3.5 flex-1 bg-brand-300">
            <span
              className={`absolute inset-y-0 ${bar.tone}`}
              style={{ left: `${bar.start}%`, width: `${bar.width}%` }}
            />
          </div>
        </div>
      ))}
      <div className="mt-0.5 flex items-center justify-between border-t border-brand-500 pt-2 font-mono text-[8px] font-semibold tracking-[0.14em] text-brand-700 uppercase">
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
      className="relative scroll-mt-24 overflow-hidden border-b border-brand-500 bg-brand-200/40"
    >
      <div
        aria-hidden="true"
        className="blueprint-grid blueprint-fade absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 hidden h-40 w-24 border-b border-l border-indigo-600/20 bg-indigo-600/[0.04] lg:block"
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
            <p className="flex items-center gap-2 font-mono text-[9px] font-semibold tracking-[0.18em] text-brand-700 uppercase lg:pb-2">
              <Sparkles
                className="h-3.5 w-3.5 text-indigo-600"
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
                  className="mt-5 inline-flex flex-wrap gap-1 border border-brand-500 bg-brand-200/70 p-1"
                >
                  {VIEWS.map(({ id, label, icon: Icon }) => {
                    const active = view === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setView(id)}
                        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none ${
                          active
                            ? "bg-brand-900 text-brand-100"
                            : "text-brand-700 hover:bg-brand-100 hover:text-brand-900"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative mt-5 flex flex-1 flex-col overflow-hidden border border-brand-900 bg-brand-900 p-2">
                  <div className="flex items-center gap-2 px-1.5 pb-2">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 bg-rose-400/80" />
                      <span className="h-1.5 w-1.5 bg-amber-400/80" />
                      <span className="h-1.5 w-1.5 bg-emerald-400/80" />
                    </span>
                    <div className="mx-auto flex h-6 w-full max-w-[280px] items-center justify-center border border-white/10 bg-white/[0.06] font-mono text-[9px] text-brand-500">
                      blueprint.app/projects/atlas
                    </div>
                    <span className="hidden items-center gap-1 border border-emerald-400/30 px-2 py-0.5 font-mono text-[8px] font-semibold text-emerald-300 uppercase sm:flex">
                      <span className="h-1 w-1 bg-emerald-400" />
                      Live
                    </span>
                  </div>

                  <div className="min-h-[248px] flex-1 overflow-hidden bg-brand-100 p-3">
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
            <BentoCard accent="emerald">
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <CardHeading
                  accent="emerald"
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
                      className={`h-8 cursor-pointer border px-3 text-[11px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none ${
                        role === item.id
                          ? "border-emerald-700 bg-emerald-700 text-white"
                          : "border-brand-500 bg-brand-100 text-brand-700 hover:border-emerald-700 hover:text-brand-900"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex flex-1 flex-col border border-brand-500 bg-brand-200/60 p-4">
                  <div className="flex flex-1 flex-col justify-center">
                    <p className="text-sm font-semibold text-brand-900">
                      {activeRole.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-brand-700">
                      {activeRole.detail}
                    </p>

                    <div className="mt-3 flex items-center gap-2 border border-brand-500 bg-brand-100 px-2.5 py-2">
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <p className="text-[10px] font-medium text-brand-700">
                        {activeRole.scope}
                      </p>
                    </div>

                    <div className="mt-3 space-y-2 border-t border-brand-500 pt-3">
                      {[
                        "Scoped project access",
                        "Role-aware controls",
                        "Changes apply immediately",
                      ].map((item) => (
                        <p
                          key={item}
                          className="flex items-center gap-2 text-[11px] font-medium text-brand-700"
                        >
                          <Check
                            className="h-3.5 w-3.5 text-emerald-700"
                            aria-hidden="true"
                          />
                          {item}
                        </p>
                      ))}
                    </div>
                  </div>

                  <p className="pt-4 font-mono text-[8px] font-semibold tracking-[0.16em] text-brand-700/80 uppercase">
                    Checked on every route
                  </p>
                </div>
              </div>
            </BentoCard>
          </Reveal>

          <Reveal className="lg:col-span-2" delay={0.1}>
            <BentoCard accent="amber">
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <CardHeading
                  accent="amber"
                  icon={Mail}
                  title="Invite in seconds"
                  description="Pick a role, add project access, and send one link. SMTP is optional."
                />

                <div className="mt-5 flex flex-1 flex-col justify-center border border-brand-500 bg-brand-200/60 p-4">
                  <div className="flex items-center gap-3 border border-brand-500 bg-brand-100 p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-amber-600 bg-amber-500/10 text-[10px] font-bold text-amber-700">
                      JD
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-brand-900">
                        jamie@studio.co
                      </p>
                      <p className="text-[10px] text-brand-700">
                        Member · 2 projects
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["Apollo", "Beacon"].map((project) => (
                      <span
                        key={project}
                        className="border border-indigo-600/30 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-indigo-700 uppercase"
                      >
                        {project}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSent(true)}
                    className={`mt-3 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 text-[11px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none ${
                      sent
                        ? "border border-emerald-700 bg-emerald-700 text-white"
                        : "bg-brand-900 text-brand-100 hover:bg-indigo-600"
                    }`}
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
                  </button>

                  <p className="mt-2.5 text-[10px] leading-relaxed text-brand-700">
                    {sent
                      ? "Email delivery is optional — the link is always ready to copy."
                      : "No SMTP? The invitation link is generated either way."}
                  </p>
                </div>
              </div>
            </BentoCard>
          </Reveal>

          <Reveal className="lg:col-span-4" delay={0.14}>
            <BentoCard accent="sky">
              <div className="p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <CardHeading
                    accent="sky"
                    icon={ShieldCheck}
                    title="Access that follows the work"
                    description="Project roles are checked on every route. Viewers read; managers change. Owners and admins can step in anywhere."
                  />

                  <div
                    role="group"
                    aria-label="Preview access level"
                    className="inline-flex border border-brand-500 bg-brand-200/70 p-1"
                  >
                    {(["viewer", "manager"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setMode(option)}
                        aria-pressed={mode === option}
                        className={`h-8 cursor-pointer px-3 text-[11px] font-semibold capitalize transition-colors focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:outline-none ${
                          mode === option
                            ? "bg-brand-900 text-brand-100"
                            : "text-brand-700 hover:text-brand-900"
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
                        className={`flex items-center gap-2.5 border px-3.5 py-3 text-[11px] font-medium transition-colors ${
                          allowed
                            ? "border-emerald-700/40 bg-emerald-600/[0.06] text-emerald-800"
                            : "border-brand-500 bg-brand-200/50 text-brand-700"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 items-center justify-center border ${
                            allowed
                              ? "border-emerald-700 bg-emerald-700 text-white"
                              : "border-brand-500 bg-brand-300 text-brand-700"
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

                <p className="mt-4 flex items-center gap-2 text-[11px] font-medium text-brand-700">
                  <X className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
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
