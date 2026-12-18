"use client";

import { useAppDispatch, useAppSelector } from "@/app/redux";
import { authClient, useSession } from "@/lib/auth-client";
import { ROLE_LABELS, usePermissions } from "@/lib/permissions";
import { setIsDarkMode, setIsSidebarCollapsed } from "@/state";
import { UserAvatar } from "@/components/UserAvatar";
import QuickSearchPanel, {
  type QuickSearchState,
} from "@/components/search/QuickSearchPanel";
import {
  buildQuickSearchEntries,
  buildSearchUrl,
  MAX_SEARCH_LENGTH,
  MIN_SEARCH_LENGTH,
  QUICK_SEARCH_LIMIT,
} from "@/lib/search";
import { useGetProfileQuery, useSearchQuery } from "@/state/api";
import {
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";
import { debounce } from "lodash";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

type NavbarProps = {
  isMobileSidebarOpen: boolean;
  onOpenMobileSidebar: () => void;
};

const SEARCH_PANEL_ID = "navbar-search";
const SEARCH_DEBOUNCE_MS = 250;

const Navbar = ({ isMobileSidebarOpen, onOpenMobileSidebar }: NavbarProps) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;
  const { data: profile } = useGetProfileQuery();
  const displayName = profile?.username ?? user?.name ?? "Account";
  const accountAvatar = {
    username: displayName,
    profilePictureUrl: profile?.profilePictureUrl ?? null,
  };
  const { role, isAdmin, user: me } = usePermissions();
  const currentUserId = me?.id ?? null;

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isSidebarCollapsed = useAppSelector(
    (state) => state.global.isSidebarCollapsed,
  );
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setDebouncedTerm(value);
      }, SEARCH_DEBOUNCE_MS),
    [],
  );

  const trimmedTerm = searchTerm.trim();
  const currentTerm = debouncedTerm;
  const hasCurrentTerm = currentTerm.length >= MIN_SEARCH_LENGTH;
  const resultsAreCurrent =
    hasCurrentTerm && currentTerm === trimmedTerm;
  const canSearch = trimmedTerm.length >= MIN_SEARCH_LENGTH;

  const {
    data: searchResults,
    isFetching: isSearchFetching,
    isError: isSearchError,
    refetch: refetchSearch,
  } = useSearchQuery(
    { query: currentTerm, limit: QUICK_SEARCH_LIMIT },
    { skip: !hasCurrentTerm },
  );

  const totalSearchResults = searchResults
    ? searchResults.totals.tasks +
      searchResults.totals.projects +
      searchResults.totals.users
    : 0;

  let quickState: QuickSearchState;
  if (!canSearch) {
    quickState = "hint";
  } else if (!resultsAreCurrent) {
    quickState = "loading";
  } else if (isSearchError) {
    quickState = "error";
  } else if (!searchResults || (isSearchFetching && !searchResults)) {
    quickState = "loading";
  } else if (totalSearchResults === 0) {
    quickState = "empty";
  } else {
    quickState = "ready";
  }

  const { entries: quickEntries, items: quickItems } = useMemo(() => {
    if (quickState !== "ready" || !searchResults) {
      return { entries: [], items: [] };
    }

    return buildQuickSearchEntries(
      searchResults,
      currentUserId,
      trimmedTerm,
    );
  }, [quickState, searchResults, currentUserId, trimmedTerm]);

  const activeQuickItem =
    activeSearchIndex >= 0 && activeSearchIndex < quickItems.length
      ? quickItems[activeSearchIndex]
      : null;
  const showSearchDropdown = isSearchOpen && trimmedTerm.length > 0;

  // Cancel a pending debounce when the navbar unmounts.
  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  // Ctrl/Cmd+K focuses global search from anywhere in the dashboard.
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLocaleLowerCase() === "k"
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Close the quick-search dropdown on outside clicks or Escape.
  useEffect(() => {
    if (!isSearchOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) {
        setIsSearchOpen(false);
        setActiveSearchIndex(-1);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setActiveSearchIndex(-1);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSearchOpen]);

  const dismissSearch = () => {
    setIsSearchOpen(false);
    setActiveSearchIndex(-1);
  };

  // Clear the navbar field once navigation has been dispatched.
  const closeSearch = () => {
    debouncedSearch.cancel();
    setSearchTerm("");
    setDebouncedTerm("");
    setActiveSearchIndex(-1);
    setIsSearchOpen(false);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setActiveSearchIndex(-1);

    const trimmed = value.trim();
    if (trimmed.length < MIN_SEARCH_LENGTH) {
      debouncedSearch.cancel();
      setDebouncedTerm("");
      setIsSearchOpen(trimmed.length > 0);
      return;
    }

    setIsSearchOpen(true);
    debouncedSearch(trimmed);
  };

  const navigateFromSearch = (href: string) => {
    closeSearch();
    router.push(href);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const term = searchTerm.trim();
    closeSearch();
    router.push(buildSearchUrl(term, "all"));
  };

  const handleSearchKeyDown = (
    event: ReactKeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "ArrowDown") {
      if (quickItems.length === 0) return;
      event.preventDefault();
      setIsSearchOpen(true);
      setActiveSearchIndex((previous) =>
        previous < 0 || previous >= quickItems.length - 1 ? 0 : previous + 1,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      if (quickItems.length === 0) return;
      event.preventDefault();
      setActiveSearchIndex((previous) =>
        previous <= 0 ? quickItems.length - 1 : previous - 1,
      );
      return;
    }

    if (event.key === "Enter" && activeQuickItem) {
      event.preventDefault();
      navigateFromSearch(activeQuickItem.href);
      return;
    }

    if (event.key === "Escape" && isSearchOpen) {
      event.preventDefault();
      dismissSearch();
    }
  };

  const handleSearchBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      dismissSearch();
    }
  };

  const handleSignOut = async () => {
    setIsAccountOpen(false);

    try {
      await authClient.signOut();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  // Close the account menu on outside clicks and Escape.
  useEffect(() => {
    if (!isAccountOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) {
        setIsAccountOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsAccountOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAccountOpen]);

  return (
    <div className="border-brand-500 bg-brand-200 flex min-h-14 items-center justify-between gap-3 border-b px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation"
          aria-controls="app-sidebar"
          aria-expanded={isMobileSidebarOpen}
          className="text-brand-800 hover:bg-brand-400 hover:text-brand-900 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none min-[1024px]:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {isSidebarCollapsed && (
          <button
            type="button"
            onClick={() => dispatch(setIsSidebarCollapsed(false))}
            aria-label="Open sidebar"
            className="text-brand-800 hover:bg-brand-400 hover:text-brand-900 hidden h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none min-[1024px]:flex"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div
          ref={searchRef}
          className="relative min-w-0"
          onBlur={handleSearchBlur}
        >
          <form
            role="search"
            onSubmit={handleSearch}
            className="relative flex h-9 w-36 items-center min-[1024px]:w-64 sm:w-56"
          >
            <Search
              className="text-brand-700 pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchTerm}
              onChange={(event) => handleSearchChange(event.target.value)}
              onFocus={() => {
                if (trimmedTerm.length > 0) setIsSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search tasks, projects, people…"
              aria-label="Search tasks, projects and people"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showSearchDropdown}
              aria-controls={showSearchDropdown ? SEARCH_PANEL_ID : undefined}
              aria-activedescendant={
                activeQuickItem
                  ? `${SEARCH_PANEL_ID}-option-${activeSearchIndex}`
                  : undefined
              }
              autoComplete="off"
              maxLength={MAX_SEARCH_LENGTH}
              className="border-brand-500 bg-brand-100 text-brand-900 placeholder:text-brand-700 focus:border-brand-900 focus:ring-brand-900/15 h-full w-full border pr-2 pl-8 text-xs transition-colors focus:ring-2 focus:outline-none"
            />
          </form>

          {showSearchDropdown && (
            <QuickSearchPanel
              id={SEARCH_PANEL_ID}
              query={trimmedTerm}
              state={quickState}
              entries={quickEntries}
              activeIndex={activeQuickItem ? activeSearchIndex : -1}
              onHover={setActiveSearchIndex}
              onSelect={closeSearch}
              onRetry={() => void refetchSearch()}
            />
          )}
        </div>
      </div>

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={() => dispatch(setIsDarkMode(!isDarkMode))}
          aria-label={
            isDarkMode ? "Switch to light mode" : "Switch to dark mode"
          }
          className="text-brand-800 hover:bg-brand-400 hover:text-brand-900 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
        >
          {isDarkMode ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </button>

        <div ref={accountRef} className="relative">
          <button
            type="button"
            onClick={() => setIsAccountOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={isAccountOpen}
            aria-label="Account menu"
            className="text-brand-800 hover:bg-brand-400 hover:text-brand-900 flex h-9 cursor-pointer items-center gap-2 rounded-md border border-transparent px-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none min-[420px]:pr-2"
          >
            <UserAvatar user={accountAvatar} size="lg" decorative />
            <span className="hidden max-w-[110px] truncate text-xs font-semibold min-[420px]:block">
              {displayName}
            </span>
            <ChevronDown
              className={`hidden h-3.5 w-3.5 shrink-0 transition-transform min-[420px]:block ${
                isAccountOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {isAccountOpen && (
            <div
              role="menu"
              aria-label="Account"
              className="border-brand-500 bg-brand-100 absolute top-full right-0 z-50 mt-1.5 w-60 overflow-hidden rounded-lg border shadow-[0_24px_60px_-24px_rgba(15,14,11,0.45)]"
            >
              <div className="border-brand-500 flex items-start gap-2.5 border-b px-3 py-2.5">
                <UserAvatar user={accountAvatar} size="lg" decorative />
                <div className="min-w-0 flex-1">
                  <p className="text-brand-900 flex items-center gap-1.5 truncate text-xs font-semibold">
                    <span className="truncate">{displayName}</span>
                    {role && (
                      <span className="shrink-0 rounded-full border border-brand-500 bg-brand-200 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.06em] text-brand-700 uppercase">
                        {ROLE_LABELS[role]}
                      </span>
                    )}
                  </p>
                  <p className="text-brand-700 mt-0.5 truncate text-[11px]">
                    {profile?.email ?? user?.email ?? ""}
                  </p>
                </div>
              </div>
              <Link
                href="/profile"
                role="menuitem"
                onClick={() => setIsAccountOpen(false)}
                className="text-brand-800 hover:bg-brand-300 flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none focus-visible:ring-inset"
              >
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                Your profile
              </Link>
              {isAdmin && (
                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={() => setIsAccountOpen(false)}
                  className="text-brand-800 hover:bg-brand-300 flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none focus-visible:ring-inset"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  Workspace settings
                </Link>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={handleSignOut}
                className="text-brand-800 hover:bg-brand-300 flex w-full cursor-pointer items-center gap-2 px-3 py-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none focus-visible:ring-inset"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
