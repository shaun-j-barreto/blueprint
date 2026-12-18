import type {
  Project,
  SearchPerson,
  SearchResults,
  SearchTask,
} from "@/state/api";

export const MIN_SEARCH_LENGTH = 2;
export const MAX_SEARCH_LENGTH = 100;
export const QUICK_SEARCH_LIMIT = 5;
export const FULL_SEARCH_LIMIT = 50;

export type SearchType = "all" | "tasks" | "projects" | "people";

export const SEARCH_TABS: Array<{ id: SearchType; label: string }> = [
  { id: "all", label: "All" },
  { id: "tasks", label: "Tasks" },
  { id: "projects", label: "Projects" },
  { id: "people", label: "People" },
];

export const normalizeSearchQuery = (value: string): string => value.trim();

export const parseSearchType = (value: string | null | undefined): SearchType =>
  SEARCH_TABS.some((tab) => tab.id === value)
    ? (value as SearchType)
    : "all";

/** `rawQuery` is kept verbatim so a trailing space survives while typing. */
export const buildSearchUrl = (
  rawQuery: string,
  type: SearchType = "all",
): string => {
  const params = new URLSearchParams();

  if (rawQuery.length > 0) params.set("q", rawQuery);
  if (type !== "all") params.set("type", type);

  const queryString = params.toString();
  return queryString ? `/search?${queryString}` : "/search";
};

export const taskSearchHref = (task: { id: number; projectId: number }): string =>
  `/projects/${task.projectId}?task=${task.id}`;

export const projectSearchHref = (projectId: number): string =>
  `/projects/${projectId}`;

export const personSearchHref = (
  userId: number,
  currentUserId: number | null | undefined,
): string =>
  currentUserId === userId ? "/profile" : `/user?person=${userId}`;

export type QuickSearchEntry =
  | {
      type: "header";
      key: string;
      label: string;
      shown: number;
      total: number;
    }
  | {
      type: "task";
      key: string;
      index: number;
      href: string;
      task: SearchTask;
    }
  | {
      type: "project";
      key: string;
      index: number;
      href: string;
      project: Project;
    }
  | {
      type: "person";
      key: string;
      index: number;
      href: string;
      person: SearchPerson;
      isSelf: boolean;
    }
  | {
      type: "all";
      key: string;
      index: number;
      href: string;
      query: string;
    };

export type QuickSearchItem = {
  key: string;
  href: string;
  ariaLabel: string;
};

/**
 * Flatten grouped suggestions into display entries plus the keyboard-navigation
 * item list. Both are built together so arrow-key indices and rendered rows can
 * never drift apart.
 */
export const buildQuickSearchEntries = (
  results: SearchResults,
  currentUserId: number | null | undefined,
  query: string,
): { entries: QuickSearchEntry[]; items: QuickSearchItem[] } => {
  const entries: QuickSearchEntry[] = [];
  const items: QuickSearchItem[] = [];

  const addHeader = (group: string, label: string, shown: number, total: number) => {
    entries.push({
      type: "header",
      key: `header-${group}`,
      label,
      shown,
      total,
    });
  };

  if (results.tasks.length > 0) {
    addHeader("tasks", "Tasks", results.tasks.length, results.totals.tasks);

    for (const task of results.tasks) {
      const key = `task-${task.id}`;
      const href = taskSearchHref(task);
      const index = items.length;

      items.push({
        key,
        href,
        ariaLabel: `Task: ${task.title}${task.project ? ` in ${task.project.name}` : ""}`,
      });
      entries.push({ type: "task", key, index, href, task });
    }
  }

  if (results.projects.length > 0) {
    addHeader(
      "projects",
      "Projects",
      results.projects.length,
      results.totals.projects,
    );

    for (const project of results.projects) {
      const key = `project-${project.id}`;
      const href = projectSearchHref(project.id);
      const index = items.length;

      items.push({
        key,
        href,
        ariaLabel: `Project: ${project.name}`,
      });
      entries.push({ type: "project", key, index, href, project });
    }
  }

  if (results.users.length > 0) {
    addHeader("people", "People", results.users.length, results.totals.users);

    for (const person of results.users) {
      const key = `person-${person.id}`;
      const href = personSearchHref(person.id, currentUserId);
      const isSelf = currentUserId === person.id;
      const index = items.length;

      items.push({
        key,
        href,
        ariaLabel: `Person: ${person.username}${isSelf ? " (you)" : ""}`,
      });
      entries.push({ type: "person", key, index, href, person, isSelf });
    }
  }

  const allHref = buildSearchUrl(query, "all");
  const allIndex = items.length;

  items.push({
    key: "view-all",
    href: allHref,
    ariaLabel: `View all results for ${query}`,
  });
  entries.push({
    type: "all",
    key: "view-all",
    index: allIndex,
    href: allHref,
    query,
  });

  return { entries, items };
};
