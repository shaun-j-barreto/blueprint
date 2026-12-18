import HighlightedText from "@/components/search/HighlightedText";
import { PriorityChip, StatusChip } from "@/components/TaskChips";
import { UserAvatar } from "@/components/UserAvatar";
import {
  personSearchHref,
  projectSearchHref,
  taskSearchHref,
} from "@/lib/search";
import type { Project, SearchPerson, SearchTask } from "@/state/api";
import { format } from "date-fns";
import {
  CalendarDays,
  ChevronRight,
  ClipboardList,
  FolderKanban,
  Mail,
  Users,
} from "lucide-react";
import Link from "next/link";

const RESULT_CARD_CLASS =
  "group border-brand-500 bg-brand-100 hover:border-brand-900 block h-full border p-4 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none";

const formatDateLabel = (value?: string | null): string | null => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return format(date, "d MMM yyyy");
};

export const TaskSearchCard = ({
  task,
  query,
}: {
  task: SearchTask;
  query: string;
}) => {
  const dueLabel = formatDateLabel(task.dueDate);

  return (
    <Link
      href={taskSearchHref(task)}
      aria-label={`Open task ${task.title}`}
      className={RESULT_CARD_CLASS}
    >
      <div className="flex items-start gap-3">
        <span
          className="border-brand-500 bg-brand-200 text-brand-700 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border"
          aria-hidden="true"
        >
          <ClipboardList className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="bp-tag">Task</span>
            <span className="text-brand-700 font-mono text-[10px]">
              #{task.id}
            </span>
            <StatusChip status={task.status} />
            <PriorityChip priority={task.priority} />
          </div>

          <h3 className="text-brand-900 mt-1.5 text-sm leading-snug font-semibold">
            <HighlightedText text={task.title} query={query} />
          </h3>

          {task.description && (
            <p className="text-brand-700 mt-1 line-clamp-2 text-[11px] leading-relaxed">
              <HighlightedText text={task.description} query={query} />
            </p>
          )}

          <div className="text-brand-700 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium">
            <span className="inline-flex min-w-0 items-center gap-1">
              <FolderKanban className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                <HighlightedText
                  text={task.project?.name ?? "Project"}
                  query={query}
                />
              </span>
            </span>

            {task.assignee && (
              <span className="inline-flex items-center gap-1">
                <UserAvatar user={task.assignee} size="xs" decorative />
                <HighlightedText
                  text={task.assignee.username}
                  query={query}
                />
              </span>
            )}

            {dueLabel && (
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3 w-3" aria-hidden="true" />
                Due {dueLabel}
              </span>
            )}
          </div>
        </div>

        <ChevronRight
          className="text-brand-700 group-hover:text-brand-900 mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
};

export const ProjectSearchCard = ({
  project,
  query,
}: {
  project: Project;
  query: string;
}) => {
  const startLabel = formatDateLabel(project.startDate);
  const endLabel = formatDateLabel(project.endDate);

  return (
    <Link
      href={projectSearchHref(project.id)}
      aria-label={`Open project ${project.name}`}
      className={RESULT_CARD_CLASS}
    >
      <div className="flex items-start gap-3">
        <span
          className="border-brand-500 bg-brand-200 text-brand-700 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border"
          aria-hidden="true"
        >
          <FolderKanban className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <span className="bp-tag">Project</span>
          <h3 className="text-brand-900 mt-1.5 text-sm leading-snug font-semibold">
            <HighlightedText text={project.name} query={query} />
          </h3>

          <p className="text-brand-700 mt-1 line-clamp-2 text-[11px] leading-relaxed">
            <HighlightedText
              text={project.description || "No description provided."}
              query={query}
            />
          </p>

          {(startLabel || endLabel) && (
            <div className="text-brand-700 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium">
              {startLabel && (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" aria-hidden="true" />
                  Starts {startLabel}
                </span>
              )}
              {endLabel && (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" aria-hidden="true" />
                  Ends {endLabel}
                </span>
              )}
            </div>
          )}
        </div>

        <ChevronRight
          className="text-brand-700 group-hover:text-brand-900 mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
};

export const PersonSearchCard = ({
  person,
  query,
  currentUserId,
}: {
  person: SearchPerson;
  query: string;
  currentUserId: number | null;
}) => {
  const isSelf = currentUserId === person.id;

  return (
    <Link
      href={personSearchHref(person.id, currentUserId)}
      aria-label={isSelf ? "Open your profile" : `Open ${person.username}'s profile`}
      className={RESULT_CARD_CLASS}
    >
      <div className="flex items-start gap-3">
        <UserAvatar user={person} size="xl" decorative />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="bp-tag">Person</span>
            {isSelf && (
              <span className="border-brand-500 bg-brand-200 text-brand-700 inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase">
                You
              </span>
            )}
          </div>

          <h3 className="text-brand-900 mt-1.5 text-sm leading-snug font-semibold">
            <HighlightedText text={person.username} query={query} />
          </h3>

          {person.jobTitle && (
            <p className="text-brand-800 mt-0.5 text-xs font-medium">
              <HighlightedText text={person.jobTitle} query={query} />
            </p>
          )}

          {person.bio && (
            <p className="text-brand-700 mt-1 line-clamp-2 text-[11px] leading-relaxed">
              <HighlightedText text={person.bio} query={query} />
            </p>
          )}

          <div className="text-brand-700 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium">
            {person.teams.length > 0 && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <Users className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  <HighlightedText
                    text={person.teams.map((team) => team.teamName).join(", ")}
                    query={query}
                  />
                </span>
              </span>
            )}

            <span className="inline-flex min-w-0 items-center gap-1">
              <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                <HighlightedText text={person.email} query={query} />
              </span>
            </span>
          </div>
        </div>

        <ChevronRight
          className="text-brand-700 group-hover:text-brand-900 mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
};
