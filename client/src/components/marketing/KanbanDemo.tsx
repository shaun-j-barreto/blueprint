"use client";

import {
  AnimatePresence,
  m,
  useReducedMotion,
  type PanInfo,
} from "motion/react";
import { Lock, Plus, RotateCcw } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

const COLUMNS = [
  { id: "backlog", label: "Backlog", dot: "bg-zinc-500" },
  { id: "progress", label: "In progress", dot: "bg-indigo-400" },
  { id: "shipped", label: "Shipped", dot: "bg-indigo-300" },
] as const;

type ColumnId = (typeof COLUMNS)[number]["id"];

const TAGS = ["Design", "Engineering", "Marketing"] as const;
type Tag = (typeof TAGS)[number];
type Filter = Tag | "All";
type Priority = "High" | "Medium" | "Low";

type DemoCard = {
  id: string;
  title: string;
  tag: Tag;
  priority: Priority;
  assignee: string;
  code: string;
  column: ColumnId;
};

const INITIAL_CARDS: DemoCard[] = [
  {
    id: "card-1",
    title: "Map the onboarding journey",
    tag: "Design",
    priority: "High",
    assignee: "Maya",
    code: "BP-104",
    column: "backlog",
  },
  {
    id: "card-2",
    title: "Draft the launch announcement",
    tag: "Marketing",
    priority: "Medium",
    assignee: "Iris",
    code: "BP-108",
    column: "backlog",
  },
  {
    id: "card-3",
    title: "Audit empty states",
    tag: "Design",
    priority: "Low",
    assignee: "Noah",
    code: "BP-112",
    column: "backlog",
  },
  {
    id: "card-4",
    title: "Build the invitation flow",
    tag: "Engineering",
    priority: "High",
    assignee: "Noah",
    code: "BP-117",
    column: "progress",
  },
  {
    id: "card-5",
    title: "Polish drag interactions",
    tag: "Engineering",
    priority: "Medium",
    assignee: "Maya",
    code: "BP-121",
    column: "progress",
  },
  {
    id: "card-6",
    title: "Ship role permissions",
    tag: "Engineering",
    priority: "High",
    assignee: "Iris",
    code: "BP-096",
    column: "shipped",
  },
  {
    id: "card-7",
    title: "Refresh workspace settings",
    tag: "Design",
    priority: "Medium",
    assignee: "Noah",
    code: "BP-101",
    column: "shipped",
  },
];

const TAG_STYLES: Record<Tag, string> = {
  Design: "border-indigo-400/30 text-indigo-300",
  Engineering: "border-white/10 text-zinc-400",
  Marketing: "border-white/10 text-zinc-400",
};

const TAG_DOTS: Record<Tag, string> = {
  Design: "bg-indigo-400",
  Engineering: "bg-zinc-400",
  Marketing: "bg-zinc-500",
};

const PRIORITY_DOTS: Record<Priority, string> = {
  High: "bg-indigo-400",
  Medium: "bg-zinc-400",
  Low: "bg-zinc-600",
};

const AVATAR_TONES = [
  "bg-indigo-500",
  "bg-indigo-600",
  "bg-zinc-600",
  "bg-indigo-400",
];

const initialsFor = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

const avatarTone = (name: string): string =>
  AVATAR_TONES[(name.charCodeAt(0) || 0) % AVATAR_TONES.length];

const columnLabel = (id: ColumnId): string =>
  COLUMNS.find((column) => column.id === id)?.label ?? id;

/**
 * The dragged card is rendered under the pointer, so skip its subtree when
 * resolving the column and read the first real column underneath it.
 */
const findColumnAt = (
  x: number,
  y: number,
  draggedId: string,
): ColumnId | null => {
  const dragged = document.querySelector(`[data-card-id="${draggedId}"]`);
  const stack = document.elementsFromPoint(x, y);

  for (const element of stack) {
    if (dragged && (element === dragged || dragged.contains(element))) {
      continue;
    }

    const column = element.closest<HTMLElement>("[data-column]");
    const id = column?.dataset.column;

    if (id) return id as ColumnId;
  }

  return null;
};

const pointFromEvent = (
  event: MouseEvent | TouchEvent | PointerEvent,
  info: PanInfo,
): { x: number; y: number } => {
  if ("changedTouches" in event) {
    const touch = event.changedTouches[0];
    if (touch) return { x: touch.clientX, y: touch.clientY };
  } else if (event.clientX !== 0 || event.clientY !== 0) {
    return { x: event.clientX, y: event.clientY };
  }

  return {
    x: info.point.x - window.scrollX,
    y: info.point.y - window.scrollY,
  };
};

const BOARD_AVATARS = ["Maya", "Noah", "Iris"];
const MAX_PER_COLUMN = 3;

export default function KanbanDemo() {
  const [cards, setCards] = useState<DemoCard[]>(() =>
    INITIAL_CARDS.map((card) => ({ ...card })),
  );
  const [filter, setFilter] = useState<Filter>("All");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [hoverColumn, setHoverColumn] = useState<ColumnId | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [pickedOrigin, setPickedOrigin] = useState<ColumnId | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [addingTo, setAddingTo] = useState<ColumnId | null>(null);
  const [draft, setDraft] = useState("");
  const nextCode = useRef(0);
  const reduceMotion = useReducedMotion();

  // When nobody is interacting, nudge a card forward every few seconds so the
  // hero feels alive without stealing control from the visitor. No column is
  // allowed past MAX_PER_COLUMN, so the demo board keeps a stable height.
  useEffect(() => {
    if (reduceMotion || draggingId || pickedId) return;

    const timer = window.setInterval(() => {
      setCards((current) => {
        const order: ColumnId[] = ["backlog", "progress", "shipped"];
        const counts: Record<ColumnId, number> = {
          backlog: 0,
          progress: 0,
          shipped: 0,
        };
        for (const card of current) counts[card.column] += 1;

        // If a manual drag pushed a column over capacity, spill the first card
        // into any column that still has room.
        const over = order.find((column) => counts[column] > MAX_PER_COLUMN);
        if (over) {
          const target = order.find(
            (column) => counts[column] < MAX_PER_COLUMN,
          );
          const card = current.find((item) => item.column === over);
          if (target && card) {
            return current.map((item) =>
              item.id === card.id ? { ...item, column: target } : item,
            );
          }
          return current;
        }

        // Prefer a forward move, but only into a column with room.
        const forward: Array<{ id: string; column: ColumnId }> = [];
        for (const card of current) {
          const nextIndex = Math.min(
            order.length - 1,
            order.indexOf(card.column) + 1,
          );
          const next = order[nextIndex];
          if (next !== card.column && counts[next] < MAX_PER_COLUMN) {
            forward.push({ id: card.id, column: next });
          }
        }
        if (forward.length > 0) {
          const move = forward[Math.floor(Math.random() * forward.length)];
          return current.map((item) =>
            item.id === move.id ? { ...item, column: move.column } : item,
          );
        }

        // Every forward target is full; move one card back so the loop keeps
        // breathing instead of parking every task in "Shipped".
        const backward: Array<{ id: string; column: ColumnId }> = [];
        for (const card of current) {
          const previousIndex = Math.max(0, order.indexOf(card.column) - 1);
          const previous = order[previousIndex];
          if (previous !== card.column && counts[previous] < MAX_PER_COLUMN) {
            backward.push({ id: card.id, column: previous });
          }
        }
        if (backward.length > 0) {
          const move = backward[Math.floor(Math.random() * backward.length)];
          return current.map((item) =>
            item.id === move.id ? { ...item, column: move.column } : item,
          );
        }

        return current;
      });
    }, 4200);

    return () => window.clearInterval(timer);
  }, [draggingId, pickedId, reduceMotion]);

  const visibleCards = useMemo(
    () => cards.filter((card) => filter === "All" || card.tag === filter),
    [cards, filter],
  );

  const moveCard = useCallback((id: string, column: ColumnId) => {
    setCards((current) =>
      current.map((card) => (card.id === id ? { ...card, column } : card)),
    );
  }, []);

  const handleDragOver = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
    id: string,
  ) => {
    const point = pointFromEvent(event, info);
    const column = findColumnAt(point.x, point.y, id);
    setHoverColumn((current) => (current === column ? current : column));
  };

  const handleDragEnd = (
    card: DemoCard,
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const point = pointFromEvent(event, info);
    const target = findColumnAt(point.x, point.y, card.id);

    setDraggingId(null);
    setHoverColumn(null);

    if (!target || target === card.column) return;

    moveCard(card.id, target);
    setAnnouncement(`${card.title} moved to ${columnLabel(target)}.`);
  };

  const moveByKeyboard = (card: DemoCard, direction: -1 | 1) => {
    const currentIndex = COLUMNS.findIndex(
      (column) => column.id === card.column,
    );
    const nextIndex = Math.min(
      COLUMNS.length - 1,
      Math.max(0, currentIndex + direction),
    );
    const target = COLUMNS[nextIndex];

    if (!target || target.id === card.column) return;

    moveCard(card.id, target.id);
    setAnnouncement(`${card.title} moved to ${target.label}.`);

    window.setTimeout(() => {
      document
        .querySelector<HTMLElement>(`[data-card-id="${card.id}"]`)
        ?.focus();
    }, 0);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    card: DemoCard,
  ) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      const nextPicked = pickedId === card.id ? null : card.id;
      setPickedId(nextPicked);
      setPickedOrigin(nextPicked ? card.column : null);
      setAnnouncement(
        nextPicked
          ? `Picked up ${card.title}. Use the left and right arrow keys to move it.`
          : `Dropped ${card.title}.`,
      );
      return;
    }

    if (pickedId !== card.id) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveByKeyboard(card, -1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveByKeyboard(card, 1);
    }

    if (event.key === "Escape") {
      event.preventDefault();
      if (pickedOrigin && pickedOrigin !== card.column) {
        moveCard(card.id, pickedOrigin);
      }
      setPickedId(null);
      setPickedOrigin(null);
      setAnnouncement("Move cancelled.");

      window.setTimeout(() => {
        document
          .querySelector<HTMLElement>(`[data-card-id="${card.id}"]`)
          ?.focus();
      }, 0);
    }
  };

  const addCard = (event: FormEvent<HTMLFormElement>, column: ColumnId) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;

    nextCode.current += 1;
    const card: DemoCard = {
      id: `custom-${nextCode.current}`,
      title: title.slice(0, 64),
      tag: filter === "All" ? "Design" : filter,
      priority: "Medium",
      assignee: "You",
      code: `BP-${110 + nextCode.current}`,
      column,
    };

    setCards((current) => [...current, card]);
    setDraft("");
    setAnnouncement(`${title} added to ${columnLabel(column)}.`);
  };

  const resetBoard = () => {
    setCards(INITIAL_CARDS.map((card) => ({ ...card })));
    setFilter("All");
    setPickedId(null);
    setPickedOrigin(null);
    setAddingTo(null);
    setDraft("");
    setAnnouncement("Demo board reset.");
  };

  const changeFilter = (next: Filter) => {
    setFilter(next);
    setPickedId(null);
    setPickedOrigin(null);
  };

  return (
    <div className="relative">
      <p id="kanban-instructions" className="sr-only">
        Press Space or Enter to pick up a card, use the left and right arrow
        keys to move it between columns, and press Space or Enter to drop it.
        Escape cancels the move.
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="relative rounded-2xl border border-white/10 bg-[#0b0b0e] p-2 shadow-[0_50px_140px_-60px_rgba(99,102,241,0.7)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />

        <div className="flex items-center gap-2 px-1.5 pt-0.5 pb-2">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
          </span>
          <div className="mx-auto flex h-5 w-full max-w-[240px] items-center justify-center gap-1.5 rounded border border-white/10 bg-white/[0.04] font-mono text-[9px] text-zinc-500">
            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
            blueprint.app/projects/atlas
          </div>
          <span className="flex items-center gap-1 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-1.5 py-0.5 text-[8px] font-semibold text-indigo-300">
            <span className="h-1 w-1 animate-pulse rounded-full bg-indigo-400" />
            Synced
          </span>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-[#0e0e11] p-2.5">
          <div className="flex items-center justify-between gap-2 pb-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white text-[10px] font-bold text-[#08080a]">
                A
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] leading-tight font-semibold text-zinc-100">
                  Atlas launch
                </p>
                <p className="font-mono text-[8px] tracking-[0.14em] text-zinc-500 uppercase">
                  Live demo · drag a card
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex -space-x-1" aria-hidden="true">
                {BOARD_AVATARS.map((name) => (
                  <span
                    key={name}
                    title={name}
                    className={`flex h-5 w-5 items-center justify-center rounded-full border border-[#0e0e11] text-[8px] font-bold text-white ${avatarTone(name)}`}
                  >
                    {initialsFor(name)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pb-2">
            <div className="flex flex-wrap items-center gap-1">
              {(["All", ...TAGS] as const).map((tag) => {
                const active = filter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => changeFilter(tag)}
                    aria-pressed={active}
                    className={`h-6 cursor-pointer rounded-md px-2 text-[8px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:outline-none ${active
                        ? "bg-indigo-500 text-white"
                        : "border border-white/10 bg-white/[0.02] text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                      }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetBoard}
              className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-white/[0.02] px-1.5 text-[8px] font-semibold text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:outline-none"
            >
              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <div className="grid min-w-[520px] grid-cols-3 gap-1.5 sm:min-w-0">
              {COLUMNS.map((column) => {
                const columnCards = visibleCards.filter(
                  (card) => card.column === column.id,
                );
                const isHovered = hoverColumn === column.id;

                return (
                  <div
                    key={column.id}
                    data-column={column.id}
                    className={`flex h-[330px] flex-col rounded-lg border p-1.5 transition-colors duration-200 ${isHovered
                        ? "border-indigo-400/50 bg-indigo-500/[0.06]"
                        : "border-white/[0.07] bg-white/[0.02]"
                      }`}
                  >
                    <div className="flex items-center justify-between px-0.5 py-1">
                      <span className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-300">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${column.dot}`}
                          aria-hidden="true"
                        />
                        {column.label}
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-1 text-[9px] text-zinc-500 tabular-nums">
                          {
                            cards.filter((card) => card.column === column.id)
                              .length
                          }
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingTo(column.id);
                          setDraft("");
                        }}
                        aria-label={`Add a task to ${column.label}`}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:outline-none"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col gap-1.5">
                      <AnimatePresence initial={false} mode="popLayout">
                        {columnCards.map((card) => {
                          const isPicked = pickedId === card.id;

                          return (
                            <m.div
                              key={card.id}
                              layout
                              layoutId={card.id}
                              data-card-id={card.id}
                              initial={{ opacity: 0, scale: 0.96 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.94 }}
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 34,
                              }}
                              drag
                              dragSnapToOrigin
                              dragMomentum={false}
                              dragElastic={0.16}
                              whileDrag={{
                                scale: 1.04,
                                zIndex: 40,
                                boxShadow:
                                  "0 24px 60px -20px rgba(0, 0, 0, 1)",
                              }}
                              onDragStart={() => {
                                setDraggingId(card.id);
                                setPickedId(null);
                                setPickedOrigin(null);
                              }}
                              onDrag={(event, info) =>
                                handleDragOver(event, info, card.id)
                              }
                              onDragEnd={(event, info) =>
                                handleDragEnd(card, event, info)
                              }
                              onKeyDown={(event) => handleKeyDown(event, card)}
                              tabIndex={0}
                              role="button"
                              aria-pressed={isPicked}
                              aria-describedby="kanban-instructions"
                              aria-label={`${card.title}. ${card.tag}. ${card.priority} priority. In ${columnLabel(card.column)}.`}
                              className={`group cursor-grab touch-none rounded-lg border bg-[#121216] p-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50 ${isPicked
                                  ? "border-indigo-400/60 ring-2 ring-indigo-400/30"
                                  : "border-white/[0.08] hover:border-indigo-400/40"
                                } ${draggingId === card.id ? "cursor-grabbing" : ""}`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[9px] font-semibold tracking-[0.1em] text-zinc-500">
                                  {card.code}
                                </span>
                                <span className="flex items-center gap-1 text-[9px] font-medium text-zinc-500">
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOTS[card.priority]}`}
                                    aria-hidden="true"
                                  />
                                  {card.priority}
                                </span>
                              </div>

                              <p className="mt-1.5 text-[11px] leading-snug font-semibold text-zinc-200">
                                {card.title}
                              </p>

                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold ${TAG_STYLES[card.tag]}`}
                                >
                                  <span
                                    className={`h-1 w-1 rounded-full ${TAG_DOTS[card.tag]}`}
                                    aria-hidden="true"
                                  />
                                  {card.tag}
                                </span>
                                <span
                                  title={card.assignee}
                                  className={`flex h-5 w-5 items-center justify-center rounded-full border border-[#121216] text-[8px] font-bold text-white ${avatarTone(card.assignee)}`}
                                >
                                  {initialsFor(card.assignee)}
                                </span>
                              </div>
                            </m.div>
                          );
                        })}
                      </AnimatePresence>

                      {addingTo === column.id && (
                        <form
                          onSubmit={(event) => addCard(event, column.id)}
                          className="rounded-lg border border-indigo-400/40 bg-[#121216] p-1.5"
                        >
                          <label
                            htmlFor={`new-task-${column.id}`}
                            className="sr-only"
                          >
                            New task title for {column.label}
                          </label>
                          <input
                            id={`new-task-${column.id}`}
                            autoFocus
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Escape") {
                                setAddingTo(null);
                                setDraft("");
                              }
                            }}
                            maxLength={64}
                            placeholder="Task title…"
                            className="h-6 w-full rounded border-0 bg-transparent px-0.5 text-[10px] text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
                          />
                          <div className="mt-1 flex items-center justify-between">
                            <span className="text-[8px] text-zinc-600">
                              Enter to add
                            </span>
                            <button
                              type="submit"
                              disabled={draft.trim().length === 0}
                              className="h-5 cursor-pointer rounded bg-indigo-500 px-1.5 text-[8px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Add
                            </button>
                          </div>
                        </form>
                      )}

                      {columnCards.length === 0 && addingTo !== column.id && (
                        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-white/[0.08] py-6 text-[9px] font-medium text-zinc-600">
                          Drop a card here
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-1 text-center text-[8px] text-zinc-600 sm:hidden">
            Swipe to see every column
          </p>
        </div>
      </div>
    </div>
  );
}
