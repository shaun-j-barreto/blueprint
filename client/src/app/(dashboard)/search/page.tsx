"use client";

import { EmptyState, PageHeader } from "@/components/directory";
import {
  PersonSearchCard,
  ProjectSearchCard,
  TaskSearchCard,
} from "@/components/search/SearchResultCards";
import {
  buildSearchUrl,
  FULL_SEARCH_LIMIT,
  MAX_SEARCH_LENGTH,
  MIN_SEARCH_LENGTH,
  parseSearchType,
  SEARCH_TABS,
  type SearchType,
} from "@/lib/search";
import { getApiErrorMessage } from "@/lib/utils";
import { useGetMeQuery, useSearchQuery } from "@/state/api";
import {
  AlertTriangle,
  Loader2,
  Search as SearchIcon,
  X,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

const SEARCH_DEBOUNCE_MS = 250;

const useDebouncedValue = (value: string, delay: number): string => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};

const SearchPageFallback = () => (
  <div
    className="mx-auto w-full max-w-5xl px-4 pt-5 pb-10 xl:px-6"
    aria-busy="true"
  >
    <div className="bg-brand-400 h-2.5 w-16 animate-pulse motion-reduce:animate-none" />
    <div className="bg-brand-400 mt-2.5 h-7 w-32 animate-pulse motion-reduce:animate-none" />
    <div className="bg-brand-500/70 mt-2.5 h-3 w-72 max-w-full animate-pulse motion-reduce:animate-none" />
    <div className="bp-panel mt-6 h-12 animate-pulse motion-reduce:animate-none" />
    <div className="mt-5 space-y-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="bp-panel h-28 animate-pulse motion-reduce:animate-none"
        />
      ))}
    </div>
    <span role="status" className="sr-only">
      Loading search…
    </span>
  </div>
);

const SearchLoading = () => (
  <div role="status" aria-live="polite">
    <p className="text-brand-700 flex items-center gap-2 text-xs">
      <Loader2
        className="h-4 w-4 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
      Searching BluePrint…
    </p>
    <div className="mt-4 space-y-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="bp-panel flex animate-pulse gap-3 p-4 motion-reduce:animate-none"
        >
          <div className="bg-brand-400 h-9 w-9 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="bg-brand-500/70 h-2.5 w-20" />
            <div className="bg-brand-400 h-4 w-2/3" />
            <div className="bg-brand-500/70 h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const ResultSection = ({
  title,
  total,
  shown,
  children,
}: {
  title: string;
  total: number;
  shown: number;
  children: ReactNode;
}) => {
  const headingId = `search-section-${title.toLocaleLowerCase()}`;

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-2.5 flex flex-wrap items-end justify-between gap-2">
        <h2
          id={headingId}
          className="text-brand-900 flex items-center gap-2 text-sm font-semibold"
        >
          {title}
          <span className="bp-count">{total}</span>
        </h2>
        {total > shown && (
          <p className="text-brand-700 text-[10px] font-medium">
            Showing top {shown} of {total}
          </p>
        )}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
};

const SearchContent = () => {
  const searchParams = useSearchParams();
  const resultsPanelId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const rawQuery = searchParams.get("q") ?? "";
  const activeType = parseSearchType(searchParams.get("type"));
  const trimmedInput = rawQuery.trim();
  const debouncedQuery = useDebouncedValue(rawQuery, SEARCH_DEBOUNCE_MS);
  const searchTerm = debouncedQuery.trim();
  const isDebouncing = debouncedQuery !== rawQuery;
  const isTooShort = trimmedInput.length < MIN_SEARCH_LENGTH;
  const canSearch = searchTerm.length >= MIN_SEARCH_LENGTH;

  const { data: me } = useGetMeQuery();
  const currentUserId = me?.user.id ?? null;

  const {
    data,
    isFetching,
    isError,
    error,
    refetch,
  } = useSearchQuery(
    { query: searchTerm, limit: FULL_SEARCH_LIMIT },
    { skip: !canSearch },
  );

  const hasCurrentError = isError && !isDebouncing;
  const showLoading =
    !isTooShort &&
    !hasCurrentError &&
    (isDebouncing || isFetching || !canSearch || !data);
  const displayResults =
    showLoading || hasCurrentError ? undefined : data;

  const totals = displayResults?.totals ?? {
    tasks: 0,
    projects: 0,
    users: 0,
  };
  const totalResults = totals.tasks + totals.projects + totals.users;
  const tabCounts: Record<SearchType, number> = {
    all: totalResults,
    tasks: totals.tasks,
    projects: totals.projects,
    people: totals.users,
  };

  const replaceSearchUrl = (nextQuery: string, nextType: SearchType) => {
    window.history.replaceState(null, "", buildSearchUrl(nextQuery, nextType));
  };

  const handleQueryChange = (value: string) => {
    // Clearing the field also resets a hidden type filter so the next search
    // starts from All instead of an invisible Projects/People tab.
    replaceSearchUrl(value, value.trim().length === 0 ? "all" : activeType);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    replaceSearchUrl(
      trimmedInput,
      trimmedInput.length === 0 ? "all" : activeType,
    );
  };

  const handleClear = () => {
    replaceSearchUrl("", "all");
    inputRef.current?.focus();
  };

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const offset = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (currentIndex + offset + SEARCH_TABS.length) % SEARCH_TABS.length;
    const nextType = SEARCH_TABS[nextIndex].id;

    replaceSearchUrl(rawQuery, nextType);
    document.getElementById(`search-tab-${nextType}`)?.focus();
  };

  const hasVisibleResults =
    displayResults !== undefined &&
    (activeType === "all"
      ? totalResults > 0
      : tabCounts[activeType] > 0);
  const activeTabLabel =
    SEARCH_TABS.find((tab) => tab.id === activeType)?.label ?? "All";

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-5 pb-10 xl:px-6">
      <PageHeader
        eyebrow="Workspace"
        title="Search"
        subtitle="Find tasks, projects and people you can access."
        right={
          <span className="bp-tag hidden sm:inline-flex" aria-hidden="true">
            Ctrl/⌘ K
          </span>
        }
      />

      <form role="search" onSubmit={handleSubmit}>
        <div className="border-brand-500 bg-brand-100 focus-within:border-brand-900 focus-within:ring-brand-900/15 flex h-12 items-center gap-2 border px-3 transition-colors focus-within:ring-2">
          <SearchIcon
            className="text-brand-700 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={rawQuery}
            onChange={(event) => handleQueryChange(event.target.value)}
            maxLength={MAX_SEARCH_LENGTH}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            placeholder="Search tasks, projects, people…"
            aria-label="Search tasks, projects and people"
            className="text-brand-900 placeholder:text-brand-700/70 h-full min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
          />
          {rawQuery.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="text-brand-700 hover:bg-brand-300 hover:text-brand-900 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {!isTooShort && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter search results"
            className="border-brand-500/80 bg-brand-200/60 inline-flex flex-wrap border p-1"
          >
            {SEARCH_TABS.map((tab, index) => {
              const isActive = activeType === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`search-tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls={resultsPanelId}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => replaceSearchUrl(rawQuery, tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`inline-flex h-8 cursor-pointer items-center gap-1.5 px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none ${
                    isActive
                      ? "bg-brand-100 text-brand-900"
                      : "text-brand-700 hover:text-brand-900"
                  }`}
                >
                  {tab.label}
                  {displayResults && (
                    <span
                      className={`ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[9px] font-semibold tabular-nums ${
                        isActive
                          ? "bg-brand-200 text-brand-800"
                          : "bg-brand-300/70 text-brand-700"
                      }`}
                    >
                      {tabCounts[tab.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p
            role="status"
            aria-live="polite"
            className="text-brand-700 text-[11px] font-medium"
          >
            {displayResults
              ? `${totalResults} result${totalResults === 1 ? "" : "s"}`
              : ""}
          </p>
        </div>
      )}

      <div
        id={resultsPanelId}
        role={isTooShort ? undefined : "tabpanel"}
        aria-labelledby={isTooShort ? undefined : `search-tab-${activeType}`}
        className="mt-5"
      >
        {isTooShort ? (
          <div className="bp-panel flex flex-col items-center px-6 py-12 text-center">
            <span className="border-brand-500 bg-brand-200 text-brand-700 flex h-10 w-10 items-center justify-center rounded-md border">
              <SearchIcon className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="text-brand-900 mt-3 text-sm font-semibold">
              {trimmedInput.length === 0
                ? "Search across BluePrint"
                : "Keep typing"}
            </p>
            <p className="text-brand-700 mt-1 max-w-md text-xs leading-relaxed">
              {trimmedInput.length === 0
                ? "Find tasks, projects, and teammates you have access to. Start typing a task title, project name, or person."
                : "Enter at least two characters to see results."}
            </p>
          </div>
        ) : showLoading ? (
          <SearchLoading />
        ) : hasCurrentError ? (
          <div
            role="alert"
            className="bp-panel flex flex-col items-center px-6 py-10 text-center"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-md border border-red-600/40 text-red-600 dark:border-red-400/40 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-brand-900 mt-3 text-sm font-semibold">
              Search failed
            </p>
            <p className="text-brand-700 mt-1 max-w-md text-xs leading-relaxed">
              {getApiErrorMessage(
                error,
                "Could not load search results. Check your connection and try again.",
              )}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="border-brand-500 bg-brand-100 text-brand-800 hover:bg-brand-300 mt-4 inline-flex h-9 cursor-pointer items-center justify-center border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
            >
              Try again
            </button>
          </div>
        ) : displayResults && hasVisibleResults ? (
          <div className="space-y-7">
            {(activeType === "all" || activeType === "tasks") &&
              displayResults.tasks.length > 0 && (
                <ResultSection
                  title="Tasks"
                  total={displayResults.totals.tasks}
                  shown={displayResults.tasks.length}
                >
                  {displayResults.tasks.map((task) => (
                    <TaskSearchCard
                      key={task.id}
                      task={task}
                      query={trimmedInput}
                    />
                  ))}
                </ResultSection>
              )}

            {(activeType === "all" || activeType === "projects") &&
              displayResults.projects.length > 0 && (
                <ResultSection
                  title="Projects"
                  total={displayResults.totals.projects}
                  shown={displayResults.projects.length}
                >
                  {displayResults.projects.map((project) => (
                    <ProjectSearchCard
                      key={project.id}
                      project={project}
                      query={trimmedInput}
                    />
                  ))}
                </ResultSection>
              )}

            {(activeType === "all" || activeType === "people") &&
              displayResults.users.length > 0 && (
                <ResultSection
                  title="People"
                  total={displayResults.totals.users}
                  shown={displayResults.users.length}
                >
                  {displayResults.users.map((person) => (
                    <PersonSearchCard
                      key={person.id}
                      person={person}
                      query={trimmedInput}
                      currentUserId={currentUserId}
                    />
                  ))}
                </ResultSection>
              )}
          </div>
        ) : displayResults ? (
          <EmptyState
            title={
              activeType === "all"
                ? `No matches for “${trimmedInput}”`
                : `No ${activeTabLabel.toLocaleLowerCase()} match “${trimmedInput}”`
            }
            hint={
              activeType === "all" || totalResults === 0
                ? "Try a different task title, project name, teammate, or team."
                : "Other result types matched this search."
            }
            icon={<SearchIcon className="h-4 w-4" aria-hidden="true" />}
            action={
              activeType !== "all" && totalResults > 0 ? (
                <button
                  type="button"
                  onClick={() => replaceSearchUrl(rawQuery, "all")}
                  className="border-brand-500 text-brand-800 hover:bg-brand-300 cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
                >
                  Show all results
                </button>
              ) : undefined
            }
          />
        ) : null}
      </div>
    </div>
  );
};

const SearchPage = () => (
  <Suspense fallback={<SearchPageFallback />}>
    <SearchContent />
  </Suspense>
);

export default SearchPage;
