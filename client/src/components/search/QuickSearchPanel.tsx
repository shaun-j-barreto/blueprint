"use client";

import HighlightedText from "@/components/search/HighlightedText";
import { UserAvatar } from "@/components/UserAvatar";
import type { QuickSearchEntry } from "@/lib/search";
import {
  AlertCircle,
  ArrowRight,
  ClipboardList,
  FolderKanban,
  Loader2,
  Search as SearchIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export type QuickSearchState =
  | "hint"
  | "loading"
  | "error"
  | "empty"
  | "ready";

type QuickSearchPanelProps = {
  id: string;
  query: string;
  state: QuickSearchState;
  entries: QuickSearchEntry[];
  activeIndex: number;
  onHover: (index: number) => void;
  onSelect: () => void;
  onRetry: () => void;
};

const optionClass = (active: boolean): string =>
  `flex items-start gap-2.5 px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/40 ${
    active ? "bg-brand-200" : "hover:bg-brand-200"
  }`;

const iconTileClass =
  "border-brand-500 bg-brand-200 text-brand-700 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border";

export default function QuickSearchPanel({
  id,
  query,
  state,
  entries,
  activeIndex,
  onHover,
  onSelect,
  onRetry,
}: QuickSearchPanelProps) {
  useEffect(() => {
    if (activeIndex < 0) return;
    document
      .getElementById(`${id}-option-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, id]);

  const optionId = (index: number) => `${id}-option-${index}`;

  return (
    <div
      id={id}
      role="listbox"
      aria-label="Search suggestions"
      className="border-brand-500 bg-brand-100 text-brand-800 absolute top-full left-0 z-50 mt-1.5 w-[min(22rem,calc(100vw-5.5rem))] overflow-hidden border shadow-[0_24px_60px_-24px_rgba(15,14,11,0.45)]"
    >
      <div className="max-h-[min(70vh,32rem)] overflow-y-auto">
        {state === "hint" && (
          <p className="text-brand-700 px-3 py-3 text-[11px] leading-relaxed">
            Type at least 2 characters to see suggestions.
          </p>
        )}

        {state === "loading" && (
          <div
            role="status"
            className="text-brand-700 flex items-center gap-2 px-3 py-3 text-[11px]"
          >
            <Loader2
              className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Searching BluePrint…
          </div>
        )}

        {state === "error" && (
          <div role="alert" className="px-3 py-3">
            <p className="text-brand-800 flex items-start gap-1.5 text-[11px] font-medium">
              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400"
                aria-hidden="true"
              />
              Couldn&apos;t load suggestions.
            </p>
            <div className="mt-1.5 flex items-center gap-2 pl-5 text-[11px]">
              <button
                type="button"
                onClick={onRetry}
                className="text-brand-900 cursor-pointer font-semibold underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
              >
                Try again
              </button>
              <span className="text-brand-700">or press Enter for the full page.</span>
            </div>
          </div>
        )}

        {state === "empty" && (
          <div className="px-3 py-3">
            <p className="text-brand-800 text-[11px] font-medium">
              No matches for “{query}”.
            </p>
            <p className="text-brand-700 mt-1 text-[11px] leading-relaxed">
              Try a task title, project name, teammate, or team.
            </p>
          </div>
        )}

        {state === "ready" &&
          entries.map((entry) => {
            if (entry.type === "header") {
              return (
                <div
                  key={entry.key}
                  role="presentation"
                  className="text-brand-700 bg-brand-200/60 flex items-center justify-between gap-2 px-3 pt-2.5 pb-1 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase"
                >
                  <span>{entry.label}</span>
                  {entry.total > entry.shown && (
                    <span className="tracking-normal normal-case">
                      Top {entry.shown} of {entry.total}
                    </span>
                  )}
                </div>
              );
            }

            if (entry.type === "task") {
              const { task } = entry;
              const isActive = activeIndex === entry.index;
              const meta = [
                task.project?.name ?? "Project",
                task.status,
                task.assignee ? `Assigned to ${task.assignee.username}` : null,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <Link
                  key={entry.key}
                  id={optionId(entry.index)}
                  href={entry.href}
                  role="option"
                  aria-selected={isActive}
                  aria-label={`Task: ${task.title}${task.project ? ` in ${task.project.name}` : ""}`}
                  onMouseEnter={() => onHover(entry.index)}
                  onClick={onSelect}
                  className={optionClass(isActive)}
                >
                  <span className={iconTileClass} aria-hidden="true">
                    <ClipboardList className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-brand-900 block truncate text-xs font-semibold">
                      <HighlightedText text={task.title} query={query} />
                    </span>
                    <span className="text-brand-700 mt-0.5 block truncate text-[10px] font-medium">
                      {meta}
                    </span>
                  </span>
                </Link>
              );
            }

            if (entry.type === "project") {
              const { project } = entry;
              const isActive = activeIndex === entry.index;

              return (
                <Link
                  key={entry.key}
                  id={optionId(entry.index)}
                  href={entry.href}
                  role="option"
                  aria-selected={isActive}
                  aria-label={`Project: ${project.name}`}
                  onMouseEnter={() => onHover(entry.index)}
                  onClick={onSelect}
                  className={optionClass(isActive)}
                >
                  <span className={iconTileClass} aria-hidden="true">
                    <FolderKanban className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-brand-900 block truncate text-xs font-semibold">
                      <HighlightedText text={project.name} query={query} />
                    </span>
                    <span className="text-brand-700 mt-0.5 line-clamp-1 block text-[10px] font-medium">
                      <HighlightedText
                        text={project.description || "No description"}
                        query={query}
                      />
                    </span>
                  </span>
                </Link>
              );
            }

            if (entry.type === "person") {
              const { person, isSelf } = entry;
              const isActive = activeIndex === entry.index;
              const meta = [
                isSelf ? "You" : null,
                person.jobTitle,
                person.teams.map((team) => team.teamName).join(", "),
                person.email,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <Link
                  key={entry.key}
                  id={optionId(entry.index)}
                  href={entry.href}
                  role="option"
                  aria-selected={isActive}
                  aria-label={
                    isSelf
                      ? "Open your profile"
                      : `Person: ${person.username}`
                  }
                  onMouseEnter={() => onHover(entry.index)}
                  onClick={onSelect}
                  className={optionClass(isActive)}
                >
                  <UserAvatar user={person} size="md" decorative />
                  <span className="min-w-0 flex-1">
                    <span className="text-brand-900 block truncate text-xs font-semibold">
                      <HighlightedText text={person.username} query={query} />
                    </span>
                    <span className="text-brand-700 mt-0.5 block truncate text-[10px] font-medium">
                      <HighlightedText text={meta} query={query} />
                    </span>
                  </span>
                </Link>
              );
            }

            const isActive = activeIndex === entry.index;

            return (
              <Link
                key={entry.key}
                id={optionId(entry.index)}
                href={entry.href}
                role="option"
                aria-selected={isActive}
                aria-label={`View all results for ${entry.query}`}
                onMouseEnter={() => onHover(entry.index)}
                onClick={onSelect}
                className={`${optionClass(isActive)} border-brand-500/70 mt-1 border-t`}
              >
                <span className={iconTileClass} aria-hidden="true">
                  <SearchIcon className="h-3.5 w-3.5" />
                </span>
                <span className="text-brand-900 min-w-0 flex-1 truncate text-xs font-semibold">
                  View all results for “{entry.query}”
                </span>
                <ArrowRight
                  className="text-brand-700 mt-1 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
      </div>
    </div>
  );
}
