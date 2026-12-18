"use client";

import AttachmentList from "@/components/AttachmentList";
import Modal from "@/components/Modal";
import { PriorityChip, StatusChip, TagChips } from "@/components/TaskChips";
import { UserAvatar } from "@/components/UserAvatar";
import { useProjectPermissions } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/utils";
import { useGetTaskQuery, type Task } from "@/state/api";
import { format } from "date-fns";
import {
  AlertTriangle,
  CalendarDays,
  FolderKanban,
  Loader2,
  Pencil,
  Target,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type TaskDetailModalProps = {
  taskId: number | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
};

const formatDateLabel = (value?: string | null): string => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return format(date, "d MMM yyyy");
};

const DetailItem = ({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex items-start gap-2">
    <span className="text-brand-700 mt-0.5 shrink-0" aria-hidden="true">
      {icon}
    </span>
    <div className="min-w-0">
      <p className="text-brand-700 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase">
        {label}
      </p>
      <div className="text-brand-900 mt-0.5 text-xs font-medium break-words">
        {children}
      </div>
    </div>
  </div>
);

const PersonValue = ({ user }: { user?: Task["author"] }) => {
  if (!user) {
    return <span className="text-brand-700 font-normal">Unassigned</span>;
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <UserAvatar user={user} size="xs" decorative />
      <span className="truncate">{user.username}</span>
    </span>
  );
};

const TaskDetailContent = ({
  taskId,
  onClose,
  onEdit,
}: {
  taskId: number;
  onClose: () => void;
  onEdit: (task: Task) => void;
}) => {
  const { data: task, isLoading, isError, error, refetch } =
    useGetTaskQuery(taskId);
  const permissions = useProjectPermissions(task?.projectId ?? 0);
  const canEdit = Boolean(task) && permissions.canContribute;

  if (isLoading) {
    return (
      <div
        role="status"
        className="text-brand-700 flex min-h-48 items-center justify-center gap-2 text-xs"
      >
        <Loader2
          className="h-4 w-4 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
        Loading task…
      </div>
    );
  }

  if (isError || !task) {
    const status =
      typeof error === "object" && error !== null && "status" in error
        ? (error as { status?: unknown }).status
        : undefined;
    const message =
      status === 404 || status === 403
        ? "This task may have been deleted, or you may not have access to its project."
        : getApiErrorMessage(
            error,
            "Could not load this task. Please try again.",
          );

    return (
      <div>
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-red-600/40 px-3 py-3 text-xs leading-relaxed text-red-700 dark:border-red-400/40 dark:text-red-300"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Could not open this task</p>
            <p className="mt-0.5">{message}</p>
          </div>
        </div>

        <div className="border-brand-500/70 mt-4 flex justify-end gap-2 border-t pt-4">
          <button
            type="button"
            onClick={() => void refetch()}
            className="border-brand-500 bg-brand-100 text-brand-800 hover:bg-brand-300 inline-flex h-9 cursor-pointer items-center justify-center border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-brand-900 text-brand-100 hover:bg-brand-800 inline-flex h-9 cursor-pointer items-center justify-center px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="bp-tag">#{task.id}</span>
        <StatusChip status={task.status} />
        <PriorityChip priority={task.priority} />
      </div>

      <h2 className="text-brand-900 mt-2 text-xl leading-snug font-semibold tracking-tight">
        {task.title}
      </h2>

      <div className="border-brand-500/70 mt-4 grid gap-4 border-y py-4 sm:grid-cols-2">
        <DetailItem label="Project" icon={<FolderKanban className="h-3.5 w-3.5" />}>
          <Link
            href={`/projects/${task.projectId}`}
            className="underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
          >
            {task.project?.name ?? `Project #${task.projectId}`}
          </Link>
        </DetailItem>

        <DetailItem label="Assignee" icon={<UserRound className="h-3.5 w-3.5" />}>
          <PersonValue user={task.assignee} />
        </DetailItem>

        <DetailItem label="Author" icon={<UserRound className="h-3.5 w-3.5" />}>
          <PersonValue user={task.author} />
        </DetailItem>

        <DetailItem label="Points" icon={<Target className="h-3.5 w-3.5" />}>
          {typeof task.points === "number" ? task.points : "Not set"}
        </DetailItem>

        <DetailItem label="Start date" icon={<CalendarDays className="h-3.5 w-3.5" />}>
          {formatDateLabel(task.startDate)}
        </DetailItem>

        <DetailItem label="Due date" icon={<CalendarDays className="h-3.5 w-3.5" />}>
          {formatDateLabel(task.dueDate)}
        </DetailItem>
      </div>

      <section className="mt-5" aria-labelledby="task-detail-description">
        <h3 id="task-detail-description" className="bp-eyebrow">
          Description
        </h3>
        <p className="text-brand-800 mt-1.5 text-xs leading-relaxed break-words whitespace-pre-line">
          {task.description?.trim() || "No description provided."}
        </p>
      </section>

      {task.tags && task.tags.trim().length > 0 && (
        <section className="mt-5" aria-labelledby="task-detail-tags">
          <h3 id="task-detail-tags" className="bp-eyebrow">
            Tags
          </h3>
          <div className="mt-2">
            <TagChips tags={task.tags} max={12} />
          </div>
        </section>
      )}

      {task.attachments && task.attachments.length > 0 && (
        <section className="mt-5" aria-labelledby="task-detail-attachments">
          <h3 id="task-detail-attachments" className="bp-eyebrow">
            Attachments ({task.attachments.length})
          </h3>
          <div className="mt-2">
            <AttachmentList attachments={task.attachments} variant="compact" />
          </div>
        </section>
      )}

      <div className="border-brand-500/70 mt-5 flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <button
          type="button"
          onClick={onClose}
          className="border-brand-500 bg-brand-100 text-brand-800 hover:bg-brand-300 inline-flex h-9 cursor-pointer items-center justify-center border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
        >
          Close
        </button>
        {canEdit && (
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="bg-brand-900 text-brand-100 hover:bg-brand-800 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit task
          </button>
        )}
      </div>
    </div>
  );
};

const TaskDetailModal = ({
  taskId,
  onClose,
  onEdit,
}: TaskDetailModalProps) => {
  if (taskId === null) return null;

  return (
    <Modal isOpen onClose={onClose} name="Task details">
      <TaskDetailContent
        key={taskId}
        taskId={taskId}
        onClose={onClose}
        onEdit={onEdit}
      />
    </Modal>
  );
};

export default TaskDetailModal;
