"use client";

import {
  CardSkeletons,
  CountPill,
  EmptyState,
  ErrorPanel,
  FilterTabs,
  PageHeader,
  PersonDrawer,
  SearchInput,
  SortSelect,
  StatSkeletons,
  StatTile,
  TeamCard,
  TeamDrawer,
  CONTROL_SURFACE_CLASS,
  type FilterOption,
  type SortOption,
} from "@/components/directory";
import ConfirmDialog from "@/components/settings/ConfirmDialog";
import Toast, { useToast } from "@/components/settings/Toast";
import TeamEditorModal from "@/components/teams/TeamEditorModal";
import {
  buildTeamDirectory,
  displayName,
  matchesSearch,
} from "@/lib/directory";
import { usePermissions } from "@/lib/permissions";
import { taskDateInfo } from "@/lib/taskStyles";
import { getApiErrorMessage } from "@/lib/utils";
import {
  Status,
  useDeleteTeamMutation,
  useGetAllTasksQuery,
  useGetProjectsQuery,
  useGetTeamsQuery,
  useGetUsersQuery,
  type Team,
  type User,
} from "@/state/api";
import { FolderKanban, Layers3, Plus, Users, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";

type TeamFilter = "all" | "open" | "no-projects";
type TeamSort = "name" | "members" | "open";

const SORT_OPTIONS: SortOption<TeamSort>[] = [
  { value: "name", label: "Name A–Z" },
  { value: "members", label: "Most members" },
  { value: "open", label: "Most open tasks" },
];

const TeamsPage = () => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TeamFilter>("all");
  const [sort, setSort] = useState<TeamSort>("name");
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editor, setEditor] = useState<{ team: Team | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Team | null>(null);
  const { isAdmin } = usePermissions();
  const [deleteTeam, { isLoading: isDeletingTeam }] = useDeleteTeamMutation();
  const { toast, show, dismiss } = useToast();

  const {
    data: teams = [],
    isLoading: isTeamsLoading,
    isError: isTeamsError,
    refetch: refetchTeams,
  } = useGetTeamsQuery();

  const {
    data: users = [],
    isLoading: isUsersLoading,
    isError: isUsersError,
    refetch: refetchUsers,
  } = useGetUsersQuery();

  const {
    data: tasks = [],
    isLoading: isTasksLoading,
    isError: isTasksError,
    refetch: refetchTasks,
  } = useGetAllTasksQuery();

  const {
    data: projects = [],
    isLoading: isProjectsLoading,
    isError: isProjectsError,
    refetch: refetchProjects,
  } = useGetProjectsQuery();

  const teamEntries = useMemo(
    () => buildTeamDirectory(teams, users, tasks, projects),
    [teams, users, tasks, projects],
  );

  const summary = useMemo(() => {
    const memberIds = new Set<number>();
    const projectIds = new Set<number>();

    teamEntries.forEach((entry) => {
      entry.members.forEach((member) => {
        if (typeof member.id === "number") {
          memberIds.add(member.id);
        }
      });

      entry.stats.projectIds.forEach((projectId) => {
        projectIds.add(projectId);
      });
    });

    // A person can belong to several teams, so summing per-team open counts
    // would count their tasks repeatedly. Workspace totals use unique tasks.
    const openTasks = tasks.filter(
      (task) =>
        task.status !== Status.Completed &&
        typeof task.assignedUserId === "number" &&
        memberIds.has(task.assignedUserId),
    );
    const overdue = openTasks.filter((task) => taskDateInfo(task).overdue).length;

    const unassigned = users.filter(
      (user) => typeof user.id === "number" && !memberIds.has(user.id),
    ).length;

    return {
      members: memberIds.size,
      projects: projectIds.size,
      open: openTasks.length,
      overdue,
      unassigned,
      withOpen: teamEntries.filter((entry) => entry.stats.open > 0).length,
      withoutProjects: teamEntries.filter(
        (entry) => entry.stats.projectCount === 0,
      ).length,
    };
  }, [teamEntries, users, tasks]);

  const filterOptions: FilterOption<TeamFilter>[] = [
    { value: "all", label: "All", count: teamEntries.length },
    { value: "open", label: "With open work", count: summary.withOpen },
    {
      value: "no-projects",
      label: "No projects",
      count: summary.withoutProjects,
    },
  ];

  const visibleTeams = useMemo(() => {
    const filtered = teamEntries.filter((entry) => {
      const { team, stats, members, productOwner, projectManager, projects } =
        entry;

      if (
        !matchesSearch(query, [
          team.teamName,
          displayName(team.teamName),
          productOwner?.username,
          projectManager?.username,
          ...members.map((member) => member.username),
          ...projects.map((project) => project.name),
        ])
      ) {
        return false;
      }

      if (filter === "open") return stats.open > 0;
      if (filter === "no-projects") return stats.projectCount === 0;

      return true;
    });

    return filtered.sort((a, b) => {
      if (sort === "members") {
        const memberDelta = b.stats.memberCount - a.stats.memberCount;
        if (memberDelta !== 0) return memberDelta;
      }

      if (sort === "open") {
        const openDelta = b.stats.open - a.stats.open;
        if (openDelta !== 0) return openDelta;
      }

      return a.team.teamName.localeCompare(b.team.teamName);
    });
  }, [teamEntries, query, filter, sort]);

  const selectedEntry = useMemo(
    () => teamEntries.find((entry) => entry.team.id === selectedTeamId) ?? null,
    [teamEntries, selectedTeamId],
  );

  const handleTeamSaved = (team: Team, mode: "create" | "edit") => {
    setEditor(null);
    setSelectedTeamId(team.id);
    show(
      "success",
      mode === "create"
        ? `${team.teamName} was created.`
        : `${team.teamName} was updated.`,
    );
  };

  const handleDeleteTeam = async () => {
    if (!pendingDelete) return;

    try {
      await deleteTeam(pendingDelete.id).unwrap();
      show("success", `${pendingDelete.teamName} was deleted.`);
      if (selectedTeamId === pendingDelete.id) setSelectedTeamId(null);
      setPendingDelete(null);
    } catch (deleteError: unknown) {
      show(
        "error",
        getApiErrorMessage(deleteError, "Could not delete that team."),
      );
      setPendingDelete(null);
    }
  };

  const isLoading =
    isTeamsLoading || isUsersLoading || isTasksLoading || isProjectsLoading;
  const isError =
    isTeamsError || isUsersError || isTasksError || isProjectsError;

  const retry = () => {
    void refetchTeams();
    void refetchUsers();
    void refetchTasks();
    void refetchProjects();
  };

  if (isLoading) {
    return (
      <div className="px-4 pb-8 xl:px-6">
        <PageHeader
          eyebrow="Organization"
          title="Teams"
          subtitle="Groups that own projects and delivery."
        />
        <StatSkeletons />
        <CardSkeletons variant="team" count={4} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="px-4 pb-8 xl:px-6">
        <PageHeader
          eyebrow="Organization"
          title="Teams"
          subtitle="Groups that own projects and delivery."
        />
        <ErrorPanel
          title="Could not load teams"
          hint="An error occurred while fetching teams, people, tasks, or projects."
          onRetry={retry}
        />
      </div>
    );
  }

  return (
    <div className="px-4 pb-8 xl:px-6">
      <PageHeader
        eyebrow="Organization"
        title="Teams"
        subtitle="Groups that own projects and delivery."
        right={
          <>
            <CountPill>
              {teamEntries.length}{" "}
              {teamEntries.length === 1 ? "team" : "teams"} · {summary.members}{" "}
              {summary.members === 1 ? "person" : "people"}
            </CountPill>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setEditor({ team: null })}
                className="bg-brand-900 text-brand-100 hover:bg-brand-800 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                New team
              </button>
            )}
          </>
        }
      />

      <section
        aria-label="Teams summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatTile
          label="Teams"
          value={teamEntries.length}
          hint={`${summary.withOpen} with open work`}
          icon={<Users className="h-4 w-4" />}
        />
        <StatTile
          label="Members"
          value={summary.members}
          hint={`${summary.unassigned} people not on a team`}
          icon={<UsersRound className="h-4 w-4" />}
        />
        <StatTile
          label="Projects covered"
          value={summary.projects}
          hint={`${summary.withoutProjects} teams with no projects`}
          icon={<FolderKanban className="h-4 w-4" />}
        />
        <StatTile
          label="Open work"
          value={summary.open}
          hint={`${summary.overdue} overdue`}
          icon={<Layers3 className="h-4 w-4" />}
          tone={summary.overdue > 0 ? "warning" : "default"}
        />
      </section>

      <section
        aria-label="Teams controls"
        className={`${CONTROL_SURFACE_CLASS} mt-4`}
      >
        <SearchInput
          value={query}
          onChange={setQuery}
          label="Search teams"
          placeholder="Search by team, person, or project…"
          className="w-full lg:max-w-sm"
        />

        <div className="flex flex-wrap items-center gap-2">
          <FilterTabs
            options={filterOptions}
            value={filter}
            onChange={setFilter}
            label="Filter teams"
          />
          <SortSelect
            options={SORT_OPTIONS}
            value={sort}
            onChange={setSort}
            label="Sort teams"
          />
        </div>
      </section>

      <section aria-labelledby="teams-list" className="mt-4">
        <h2 id="teams-list" className="sr-only">
          Teams
        </h2>

        {visibleTeams.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            {visibleTeams.map((entry) => (
              <TeamCard
                key={entry.team.id}
                entry={entry}
                onSelect={(selected) => setSelectedTeamId(selected.team.id)}
              />
            ))}
          </div>
        ) : teamEntries.length === 0 ? (
          <EmptyState
            title="No teams yet"
            hint={
              isAdmin
                ? "Create a team to group people, leaders and projects."
                : "Teams will appear here once an owner or admin creates them."
            }
            icon={<Users className="h-4 w-4" aria-hidden="true" />}
            action={
              isAdmin ? (
                <button
                  type="button"
                  onClick={() => setEditor({ team: null })}
                  className="bg-brand-900 text-brand-100 hover:bg-brand-800 inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Create your first team
                </button>
              ) : undefined
            }
          />
        ) : (
          <EmptyState
            title="No teams match"
            hint="Try a different search term or filter."
            icon={<Users className="h-4 w-4" aria-hidden="true" />}
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="border-brand-500 text-brand-800 hover:bg-brand-300 cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
              >
                Clear search and filters
              </button>
            }
          />
        )}
      </section>

      <TeamDrawer
        entry={selectedEntry}
        tasks={tasks}
        onClose={() => setSelectedTeamId(null)}
        onSelectPerson={setSelectedUser}
        onEdit={isAdmin ? (team) => setEditor({ team }) : undefined}
        onDelete={isAdmin ? (team) => setPendingDelete(team) : undefined}
      />

      <PersonDrawer
        user={selectedUser}
        teams={teams}
        tasks={tasks}
        projects={projects}
        onClose={() => setSelectedUser(null)}
        layer={60}
      />

      <TeamEditorModal
        open={editor !== null}
        team={editor?.team ?? null}
        users={users}
        projects={projects}
        onClose={() => setEditor(null)}
        onSaved={handleTeamSaved}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title={
          pendingDelete
            ? `Delete ${pendingDelete.teamName}?`
            : "Delete team?"
        }
        description={
          pendingDelete
            ? `${pendingDelete.users?.length ?? 0} ${
                (pendingDelete.users?.length ?? 0) === 1 ? "member" : "members"
              } will lose their membership in this team, but keep their other teams. ${
                pendingDelete.projects?.length ?? 0
              } project ${
                (pendingDelete.projects?.length ?? 0) === 1 ? "link" : "links"
              } will be removed. Projects, tasks, and project access are not deleted.`
            : ""
        }
        confirmLabel="Delete team"
        isLoading={isDeletingTeam}
        onConfirm={() => void handleDeleteTeam()}
        onClose={() => {
          if (!isDeletingTeam) setPendingDelete(null);
        }}
      />

      <Toast toast={toast} onDismiss={dismiss} />
    </div>
  );
};

export default TeamsPage;
