"use client";

import ModalEditTask from "@/components/ModalEditTask";
import TaskDetailModal from "@/components/TaskDetailModal";
import type { Task } from "@/state/api";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const parseTaskId = (value: string | null): number | null => {
  if (!value || !/^\d+$/.test(value)) return null;

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

/**
 * URL-driven task dialog for `/projects/:id?task=:taskId`. Shared search links
 * and notification-style deep links open here; the project page itself remains
 * the same board/list/table/timeline underneath.
 */
export default function TaskDeepLink() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const taskId = parseTaskId(searchParams.get("task"));
  const activeEditingTask =
    taskId !== null && editingTask?.id === taskId ? editingTask : null;

  if (taskId === null) return null;

  const closeDetail = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("task");
    const queryString = params.toString();

    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  if (activeEditingTask) {
    return (
      <ModalEditTask
        isOpen
        task={activeEditingTask}
        onClose={() => setEditingTask(null)}
      />
    );
  }

  return (
    <TaskDetailModal
      taskId={taskId}
      onClose={closeDetail}
      onEdit={(task) => setEditingTask(task)}
    />
  );
}
