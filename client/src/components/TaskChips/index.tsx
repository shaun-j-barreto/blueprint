"use client";

import {
    priorityMeta,
    splitTags,
    statusMeta,
    type TaskAccent,
} from "@/lib/taskStyles";

type TaskChipProps = {
    meta?: TaskAccent;
    /** Overrides `meta.label`, e.g. for project phases. */
    label?: string;
    weight?: "medium" | "semibold";
    className?: string;
};

/** A status/priority pill shared by cards, the table and both timelines. */
const TaskChip = ({
    meta,
    label,
    weight = "medium",
    className = "",
}: TaskChipProps) => {
    const text = label ?? meta?.label;

    if (!text) return null;

    return (
        <span
            className={`inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.06em] uppercase ${
                weight === "medium" ? "font-medium" : ""
            } ${
                meta?.chip ?? "border-brand-500 bg-brand-300 text-brand-700"
            } ${className}`}
        >
            {meta && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`} />}
            <span className="truncate">{text}</span>
        </span>
    );
};

export const StatusChip = ({
    status,
    weight = "medium",
    className,
}: {
    status?: string | null;
    weight?: "medium" | "semibold";
    className?: string;
}) => (
    <TaskChip
        meta={status ? statusMeta[status] : undefined}
        weight={weight}
        className={className}
    />
);

export const PriorityChip = ({
    priority,
    weight = "medium",
    className,
}: {
    priority?: string | null;
    weight?: "medium" | "semibold";
    className?: string;
}) => (
    <TaskChip
        meta={priority ? priorityMeta[priority] : undefined}
        weight={weight}
        className={className}
    />
);

type TagChipsProps = {
    tags?: string | null;
    /** Maximum number of chips shown before collapsing into `+N`. */
    max?: number;
    className?: string;
};

export const TagChips = ({ tags, max = 3, className = "" }: TagChipsProps) => {
    const items = splitTags(tags);

    if (items.length === 0) return null;

    const visible = items.slice(0, max);
    const hidden = items.length - visible.length;

    return (
        <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
            {visible.map((tag) => (
                <span
                    key={tag}
                    title={`#${tag}`}
                    className="inline-flex max-w-[140px] items-center rounded-md border border-brand-500 bg-brand-400/70 px-1.5 py-0.5 text-[11px] font-medium text-brand-800 dark:bg-white/5"
                >
                    <span className="truncate">#{tag}</span>
                </span>
            ))}
            {hidden > 0 && (
                <span
                    title={items.join(", ")}
                    className="rounded-full border border-brand-500 px-1.5 text-[11px] font-medium text-brand-700"
                >
                    +{hidden}
                </span>
            )}
        </div>
    );
};

export { TaskChip };
