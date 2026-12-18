"use client";

import Modal from "@/components/Modal";
import { UserAvatar } from "@/components/UserAvatar";
import { displayName } from "@/lib/directory";
import { getApiErrorMessage } from "@/lib/utils";
import {
  useCreateTeamMutation,
  useUpdateTeamMutation,
  type Project,
  type Team,
  type TeamPayload,
  type User,
} from "@/state/api";
import { Loader2, Search as SearchIcon } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

type TeamEditorModalProps = {
  open: boolean;
  /** null creates a new team; an existing team opens the edit form. */
  team: Team | null;
  users: User[];
  projects: Project[];
  onClose: () => void;
  onSaved: (team: Team, mode: "create" | "edit") => void;
};

type TeamEditorFormProps = Omit<TeamEditorModalProps, "open">;

const TeamEditorForm = ({
  team,
  users,
  projects,
  onClose,
  onSaved,
}: TeamEditorFormProps) => {
  const [name, setName] = useState(team?.teamName ?? "");
  const [description, setDescription] = useState(team?.description ?? "");
  const [productOwnerUserId, setProductOwnerUserId] = useState(
    team?.productOwnerUserId ? String(team.productOwnerUserId) : "",
  );
  const [projectManagerUserId, setProjectManagerUserId] = useState(
    team?.projectManagerUserId ? String(team.projectManagerUserId) : "",
  );
  const [memberIds, setMemberIds] = useState<Set<number>>(
    () => new Set((team?.users ?? []).map((member) => member.id)),
  );
  const [projectIds, setProjectIds] = useState<Set<number>>(
    () => new Set((team?.projects ?? []).map((project) => project.id)),
  );
  const [memberSearch, setMemberSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [error, setError] = useState("");

  const [createTeam, { isLoading: isCreating }] = useCreateTeamMutation();
  const [updateTeam, { isLoading: isUpdating }] = useUpdateTeamMutation();
  const isSaving = isCreating || isUpdating;

  const sortedUsers = useMemo(
    () =>
      users
        .filter(
          (user): user is User & { id: number } => typeof user.id === "number",
        )
        .sort((a, b) =>
          displayName(a.username).localeCompare(displayName(b.username)),
        ),
    [users],
  );

  const filteredUsers = useMemo(() => {
    const query = memberSearch.trim().toLocaleLowerCase();
    if (!query) return sortedUsers;

    return sortedUsers.filter((user) =>
      [
        user.username,
        displayName(user.username),
        user.email,
        user.jobTitle,
        ...(user.teams ?? []).map((entry) => entry.teamName),
      ].some((value) => value?.toLocaleLowerCase().includes(query)),
    );
  }, [memberSearch, sortedUsers]);

  const filteredProjects = useMemo(() => {
    const query = projectSearch.trim().toLocaleLowerCase();
    if (!query) return projects;

    return projects.filter((project) =>
      [project.name, project.description].some((value) =>
        value?.toLocaleLowerCase().includes(query),
      ),
    );
  }, [projectSearch, projects]);

  const toggleMember = (userId: number) => {
    setMemberIds((current) => {
      const next = new Set(current);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const toggleProject = (projectId: number) => {
    setProjectIds((current) => {
      const next = new Set(current);
      if (next.has(projectId)) next.delete(projectId);
      else next.add(projectId);
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      setError("Team name must be between 2 and 50 characters.");
      return;
    }

    setError("");

    const payload: TeamPayload = {
      name: trimmedName,
      description: description.trim() || null,
      productOwnerUserId: productOwnerUserId ? Number(productOwnerUserId) : null,
      projectManagerUserId: projectManagerUserId
        ? Number(projectManagerUserId)
        : null,
      memberIds: Array.from(memberIds),
      projectIds: Array.from(projectIds),
    };

    try {
      const saved = team
        ? await updateTeam({ teamId: team.id, body: payload }).unwrap()
        : await createTeam(payload).unwrap();

      onSaved(saved, team ? "edit" : "create");
    } catch (saveError: unknown) {
      setError(
        getApiErrorMessage(
          saveError,
          "Could not save this team. Please try again.",
        ),
      );
    }
  };

  const inputClass =
    "border-brand-500 bg-brand-100 text-brand-900 placeholder:text-brand-700/70 focus:border-brand-900 focus:ring-brand-900/15 h-10 w-full border px-3 text-xs transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <label
            htmlFor="team-name"
            className="text-brand-800 text-xs font-semibold"
          >
            Team name
          </label>
          <span className="text-brand-700 text-[10px] tabular-nums">
            {name.length}/50
          </span>
        </div>
        <input
          id="team-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={50}
          required
          minLength={2}
          autoComplete="off"
          placeholder="e.g. Platform Engineering"
          disabled={isSaving}
          className={inputClass}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <label
            htmlFor="team-description"
            className="text-brand-800 text-xs font-semibold"
          >
            Description{" "}
            <span className="text-brand-700 font-normal">(optional)</span>
          </label>
          <span className="text-brand-700 text-[10px] tabular-nums">
            {description.length}/240
          </span>
        </div>
        <textarea
          id="team-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={240}
          rows={2}
          placeholder="What this team owns and how it works with others."
          disabled={isSaving}
          className={`${inputClass} h-auto min-h-20 resize-y py-2.5 leading-relaxed`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="team-product-owner"
            className="text-brand-800 mb-1.5 block text-xs font-semibold"
          >
            Product owner{" "}
            <span className="text-brand-700 font-normal">(optional)</span>
          </label>
          <select
            id="team-product-owner"
            value={productOwnerUserId}
            onChange={(event) => setProductOwnerUserId(event.target.value)}
            disabled={isSaving}
            className={inputClass}
          >
            <option value="">Unassigned</option>
            {sortedUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {displayName(user.username)} (@{user.username})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="team-project-manager"
            className="text-brand-800 mb-1.5 block text-xs font-semibold"
          >
            Project manager{" "}
            <span className="text-brand-700 font-normal">(optional)</span>
          </label>
          <select
            id="team-project-manager"
            value={projectManagerUserId}
            onChange={(event) => setProjectManagerUserId(event.target.value)}
            disabled={isSaving}
            className={inputClass}
          >
            <option value="">Unassigned</option>
            {sortedUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {displayName(user.username)} (@{user.username})
              </option>
            ))}
          </select>
        </div>
      </div>

      <section aria-labelledby="team-members-label">
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <h3
            id="team-members-label"
            className="text-brand-800 text-xs font-semibold"
          >
            Members{" "}
            <span className="text-brand-700 font-normal">
              ({memberIds.size} selected)
            </span>
          </h3>
        </div>
        <p className="text-brand-700 mb-2 text-[11px] leading-relaxed">
          A person can belong to more than one team. Changes here only affect
          this team.
        </p>

        <div className="relative">
          <SearchIcon
            className="text-brand-700 pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={memberSearch}
            onChange={(event) => setMemberSearch(event.target.value)}
            placeholder="Filter people by name, email, or team"
            aria-label="Filter team members"
            autoComplete="off"
            disabled={isSaving}
            className={`${inputClass} h-9 pl-8`}
          />
        </div>

        <div className="border-brand-500/70 divide-brand-500/50 mt-2 max-h-56 divide-y overflow-y-auto border">
          {filteredUsers.length === 0 ? (
            <p className="text-brand-700 px-3 py-3 text-[11px]">
              No active members match that filter.
            </p>
          ) : (
            filteredUsers.map((user) => {
              const checked = memberIds.has(user.id);
              const otherTeams = (user.teams ?? [])
                .filter((entry) => entry.id !== team?.id)
                .map((entry) => entry.teamName);

              return (
                <label
                  key={user.id}
                  className="hover:bg-brand-200/50 flex cursor-pointer items-start gap-2.5 px-2.5 py-2 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMember(user.id)}
                    disabled={isSaving}
                    className="accent-brand-900 mt-1 h-4 w-4 shrink-0 cursor-pointer"
                  />
                  <UserAvatar user={user} size="md" decorative />
                  <span className="min-w-0 flex-1">
                    <span className="text-brand-900 block truncate text-xs font-semibold">
                      {displayName(user.username)}
                      <span className="text-brand-700 ml-1.5 font-normal">
                        @{user.username}
                      </span>
                    </span>
                    {otherTeams.length > 0 ? (
                      <span className="text-brand-700 mt-0.5 block truncate text-[10px] font-medium">
                        Also in {otherTeams.join(", ")}
                      </span>
                    ) : (
                      <span className="text-brand-700 mt-0.5 block truncate text-[10px]">
                        {user.email ?? "Workspace member"}
                      </span>
                    )}
                  </span>
                </label>
              );
            })
          )}
        </div>
      </section>

      <section aria-labelledby="team-projects-label">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3
            id="team-projects-label"
            className="text-brand-800 text-xs font-semibold"
          >
            Projects{" "}
            <span className="text-brand-700 font-normal">
              ({projectIds.size} linked)
            </span>
          </h3>
        </div>

        {projects.length > 0 && (
          <div className="relative">
            <SearchIcon
              className="text-brand-700 pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={projectSearch}
              onChange={(event) => setProjectSearch(event.target.value)}
              placeholder="Filter projects"
              aria-label="Filter team projects"
              autoComplete="off"
              disabled={isSaving}
              className={`${inputClass} h-9 pl-8`}
            />
          </div>
        )}

        <div className="border-brand-500/70 divide-brand-500/50 mt-2 max-h-44 divide-y overflow-y-auto border">
          {projects.length === 0 ? (
            <p className="text-brand-700 px-3 py-3 text-[11px]">
              No projects exist in this workspace yet.
            </p>
          ) : filteredProjects.length === 0 ? (
            <p className="text-brand-700 px-3 py-3 text-[11px]">
              No projects match that filter.
            </p>
          ) : (
            filteredProjects.map((project) => {
              const checked = projectIds.has(project.id);

              return (
                <label
                  key={project.id}
                  className="hover:bg-brand-200/50 flex cursor-pointer items-start gap-2.5 px-2.5 py-2 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleProject(project.id)}
                    disabled={isSaving}
                    className="accent-brand-900 mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="text-brand-900 block truncate text-xs font-semibold">
                      {project.name}
                    </span>
                    {project.description && (
                      <span className="text-brand-700 mt-0.5 line-clamp-1 block text-[10px]">
                        {project.description}
                      </span>
                    )}
                  </span>
                </label>
              );
            })
          )}
        </div>
        <p className="text-brand-700 mt-1.5 text-[10px] leading-relaxed">
          Linking a project does not add team members to it or grant project
          access.
        </p>
      </section>

      {error && (
        <p
          role="alert"
          className="border border-red-600/40 px-3 py-2.5 text-[11px] leading-relaxed font-medium text-red-700 dark:border-red-400/40 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <div className="border-brand-500/70 flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          className="border-brand-500 bg-brand-100 text-brand-800 hover:bg-brand-300 inline-flex h-9 cursor-pointer items-center justify-center border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="bg-brand-900 text-brand-100 hover:bg-brand-800 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving && (
            <Loader2
              className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          {isSaving
            ? "Saving…"
            : team
              ? "Save changes"
              : "Create team"}
        </button>
      </div>
    </form>
  );
};

const TeamEditorModal = ({
  open,
  team,
  users,
  projects,
  onClose,
  onSaved,
}: TeamEditorModalProps) => (
  <Modal
    isOpen={open}
    onClose={onClose}
    name={team ? "Edit Team" : "Create Team"}
  >
    {open ? (
      <TeamEditorForm
        key={team?.id ?? "new"}
        team={team}
        users={users}
        projects={projects}
        onClose={onClose}
        onSaved={onSaved}
      />
    ) : null}
  </Modal>
);

export default TeamEditorModal;
