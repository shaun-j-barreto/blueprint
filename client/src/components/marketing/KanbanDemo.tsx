"use client";

import { AnimatePresence, m, type PanInfo } from "motion/react";
import { Lock, Plus, RotateCcw } from "lucide-react";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

const COLUMNS = [
  { id: "backlog", label: "Backlog", dot: "bg-brand-600" },
  { id: "progress", label: "In progress", dot: "bg-amber-500" },
  { id: "shipped", label: "Shipped", dot: "bg-emerald-600" },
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
  Design: "border-indigo-600/40 text-indigo-700",
  Engineering: "border-sky-600/40 text-sky-700",
  Marketing: "border-amber-600/40 text-amber-700",
};

const TAG_DOTS: Record<Tag, string> = {
  Design: "bg-indigo-600",
  Engineering: "bg-sky-600",
  Marketing: "bg-amber-500",
};

const PRIORITY_DOTS: Record<Priority, string> = {
  High: "bg-rose-500",
  Medium: "bg-amber-500",
  Low: "bg-brand-600",
};

const AVATAR_TONES = [
  "bg-indigo-600",
  "bg-amber-600",
  "bg-emerald-600",
  "bg-fuchsia-600",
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

      <div className="border border-brand-900 bg-brand-900 p-2 shadow-[6px_6px_0_0_#0f0e0b]">
        <div className="flex items-center gap-2 px-1.5 pt-0.5 pb-2">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2 w-2 bg-rose-400/80" />
            <span className="h-2 w-2 bg-amber-400/80" />
            <span className="h-2 w-2 bg-emerald-400/80" />
          </span>
          <div className="mx-auto flex h-5 w-full max-w-[240px] items-center justify-center gap-1.5 border border-brand-600/60 bg-white/[0.06] font-mono text-[9px] text-brand-500">
            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
            blueprint.app/projects/atlas
          </div>
        </div>

        <div className="bg-brand-200 p-2.5">
          <div className="flex items-center justify-between gap-2 pb-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-brand-900 text-[10px] font-bold text-brand-100">
                A
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] leading-tight font-semibold text-brand-900">
                  Atlas launch
                </p>
                <p className="font-mono text-[8px] tracking-[0.14em] text-brand-700 uppercase">
                  Live demo · drag a card
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex gap-1" aria-hidden="true">
                {BOARD_AVATARS.map((name) => (
                  <span
                    key={name}
                    title={name}
                    className={`flex h-5 w-5 items-center justify-center text-[8px] font-bold text-white ${avatarTone(name)}`}
                  >
                    {initialsFor(name)}
                  </span>
                ))}
              </div>
              <span className="flex items-center gap-1 border border-emerald-600/50 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-700">
                <span className="h-1 w-1 bg-emerald-600" />
                Synced
              </span>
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
                    className={`h-5 cursor-pointer px-2 text-[8px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none ${
                      active
                        ? "bg-brand-900 text-brand-100"
                        : "border border-brand-500 bg-brand-100 text-brand-700 hover:bg-brand-300 hover:text-brand-900"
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
              className="flex h-5 shrink-0 cursor-pointer items-center gap-1 border border-brand-500 bg-brand-100 px-1.5 text-[8px] font-semibold text-brand-700 transition-colors hover:bg-brand-300 hover:text-brand-900 focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
            >
              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <div className="grid min-w-[520px] grid-cols-3 gap-1.5">
              {COLUMNS.map((column) => {
                const columnCards = visibleCards.filter(
                  (card) => card.column === column.id,
                );
                const isHovered = hoverColumn === column.id;

                return (
                  <div
                    key={column.id}
                    data-column={column.id}
                    className={`flex min-h-[286px] flex-col border p-1.5 transition-colors duration-200 ${
                      isHovered
                        ? "border-indigo-500 bg-indigo-600/[0.06]"
                        : "border-brand-500 bg-brand-300/50"
                    }`}
                  >
                    <div className="flex items-center justify-between px-0.5 py-1">
                      <span className="flex items-center gap-1.5 text-[10px] font-semibold text-brand-800">
                        <span
                          className={`h-1.5 w-1.5 ${column.dot}`}
                          aria-hidden="true"
                        />
                        {column.label}
                        <span className="bg-brand-100 px-1 text-[9px] text-brand-700 tabular-nums">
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
                        className="flex h-4 w-4 cursor-pointer items-center justify-center text-brand-700 transition-colors hover:bg-brand-100 hover:text-brand-900 focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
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
                                boxShadow: "5px 5px 0 0 #0f0e0b",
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
                              className={`group cursor-grab touch-none border bg-brand-100 p-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
                                isPicked
                                  ? "border-indigo-500 ring-2 ring-indigo-500/30"
                                  : "border-brand-500 hover:border-indigo-500"
                              } ${draggingId === card.id ? "cursor-grabbing" : ""}`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[9px] font-semibold tracking-[0.1em] text-brand-700/80">
                                  {card.code}
                                </span>
                                <span className="flex items-center gap-1 text-[9px] font-medium text-brand-700">
                                  <span
                                    className={`h-1.5 w-1.5 ${PRIORITY_DOTS[card.priority]}`}
                                    aria-hidden="true"
                                  />
                                  {card.priority}
                                </span>
                              </div>

                              <p className="mt-1.5 text-[11px] leading-snug font-semibold text-brand-900">
                                {card.title}
                              </p>

                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[9px] font-semibold ${TAG_STYLES[card.tag]}`}
                                >
                                  <span
                                    className={`h-1 w-1 ${TAG_DOTS[card.tag]}`}
                                    aria-hidden="true"
                                  />
                                  {card.tag}
                                </span>
                                <span
                                  title={card.assignee}
                                  className={`flex h-5 w-5 items-center justify-center text-[8px] font-bold text-white ${avatarTone(card.assignee)}`}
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
                          className="border border-indigo-500 bg-brand-100 p-1.5"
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
                            className="h-6 w-full border-0 bg-transparent px-0.5 text-[10px] text-brand-900 placeholder:text-brand-700/70 focus:outline-none"
                          />
                          <div className="mt-1 flex items-center justify-between">
                            <span className="text-[8px] text-brand-700">
                              Enter to add
                            </span>
                            <button
                              type="submit"
                              disabled={draft.trim().length === 0}
                              className="h-5 cursor-pointer bg-brand-900 px-1.5 text-[8px] font-semibold text-brand-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Add
                            </button>
                          </div>
                        </form>
                      )}

                      {columnCards.length === 0 && addingTo !== column.id && (
                        <div className="flex flex-1 items-center justify-center border border-dashed border-brand-500 py-6 text-[9px] font-medium text-brand-700/70">
                          Drop a card here
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-1 text-center text-[8px] text-brand-700 sm:hidden">
            Swipe to see every column
          </p>
        </div>
      </div>
    </div>
  );
}
