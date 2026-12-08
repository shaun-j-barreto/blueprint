"use client";

import Header from "@/components/Header";
import ModalNewTask from "@/components/ModalNewTask";
import TaskCard from "@/components/TaskCard";
import { useSession } from "@/lib/auth-client";
import { Priority, Task, useGetTasksByUserQuery } from "@/state/api";
import { useState } from "react";

type Props = {
    priority: Priority;
};

const ReusablePage = ({ priority }: Props) => {
    const [isModalNewTaskOpen, setIsModalNewTaskOpen] = useState(false);

    const { data: session } = useSession();
    const sessionUserId = Number(session?.user?.id);
    const userId =
        Number.isInteger(sessionUserId) && sessionUserId > 0
            ? sessionUserId
            : null;

    const {
        data: tasks,
        isLoading,
        isError: isTasksError,
    } = useGetTasksByUserQuery(userId ?? 0, {
        skip: userId === null,
    });

    const filteredTasks = tasks?.filter(
        (task: Task) => task.priority === priority,
    );

    if (userId === null || isLoading)
        return <div className="text-brand-700 p-8 text-sm">Loading tasks…</div>;
    if (isTasksError)
        return (
            <div className="text-brand-700 p-8 text-sm">
                Could not load tasks. Try refreshing the page.
            </div>
        );

    return (
        <div className="m-5 p-4">
            <ModalNewTask
                isOpen={isModalNewTaskOpen}
                onClose={() => setIsModalNewTaskOpen(false)}
            />

            <Header
                name="Priority Page"
                buttonComponent={
                    <button
                        className="bp-btn bp-btn-primary h-9 px-4 text-xs"
                        onClick={() => setIsModalNewTaskOpen(true)}
                    >
                        Add Task
                    </button>
                }
            />

            {isLoading ? (
                <div>Loading tasks...</div>
            ) : (
                <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredTasks?.length === 0 ? (
                        <div className="text-brand-700 text-sm">
                            No tasks found for this priority.
                        </div>
                    ) : (
                        filteredTasks?.map((task: Task) => (
                            <TaskCard key={task.id} task={task} />
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default ReusablePage;
