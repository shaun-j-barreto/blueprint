import { Request, Response } from "express";
import { prisma } from "../prisma.js";
import {
  accessibleProjectIds,
  publicUserSelect,
} from "../lib/access.js";
import { currentUser } from "../middleware/auth.js";
import { searchQuerySchema } from "../validation/schemas.js";

const DEFAULT_LIMIT = 20;

/**
 * Case-insensitive text matching shared by filtering (Prisma) and ranking (JS).
 * Matches must include the query string; ranking then promotes exact, prefix
 * and word-prefix hits above matches buried in a description or bio.
 */
const scoreText = (
  value: string | null | undefined,
  query: string,
  tier: "primary" | "secondary",
): number => {
  if (!value) return 0;

  const text = value.trim().toLocaleLowerCase();
  if (!text) return 0;

  if (text === query) return tier === "primary" ? 100 : 60;
  if (text.startsWith(query)) return tier === "primary" ? 90 : 55;
  if (text.split(/\s+/).some((part) => part.startsWith(query))) {
    return tier === "primary" ? 80 : 50;
  }
  if (text.includes(query)) return tier === "primary" ? 70 : 40;

  return 0;
};

const scoreFields = (
  primary: Array<string | null | undefined>,
  secondary: Array<string | null | undefined>,
  query: string,
): number => {
  let best = 0;

  for (const value of primary) {
    best = Math.max(best, scoreText(value, query, "primary"));
  }

  if (best > 0) return best;

  for (const value of secondary) {
    best = Math.max(best, scoreText(value, query, "secondary"));
  }

  return best;
};

const rankMatches = <T extends { id: number }>(
  items: T[],
  labelFor: (item: T) => string,
  scoreFor: (item: T) => number,
): T[] =>
  items
    .map((item) => ({
      item,
      label: labelFor(item),
      score: scoreFor(item),
    }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.label.localeCompare(b.label, undefined, { sensitivity: "base" }) ||
        a.item.id - b.item.id,
    )
    .map((entry) => entry.item);

/**
 * Workspace search. Task and project hits are limited to projects the caller
 * can read; people search stays workspace-wide for active users only. Results
 * are ranked per type and capped by the optional `limit` query parameter.
 */
export const search = async (req: Request, res: Response): Promise<void> => {
  const user = currentUser(res);
  const parsed = searchQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    res.status(400).json({
      message:
        parsed.error.issues[0]?.message ?? "Invalid search query",
    });
    return;
  }

  const rawQuery = parsed.data.query;
  const normalizedQuery = rawQuery.toLocaleLowerCase();
  const limit = parsed.data.limit ?? DEFAULT_LIMIT;

  try {
    const accessibleIds = await accessibleProjectIds(user);

    const taskScope =
      accessibleIds === null ? {} : { projectId: { in: accessibleIds } };
    const projectScope =
      accessibleIds === null ? {} : { id: { in: accessibleIds } };

    const contains = (value: string) => ({
      contains: value,
      mode: "insensitive" as const,
    });

    const [taskMatches, projectMatches, userMatches] = await Promise.all([
      prisma.task.findMany({
        where: {
          AND: [
            taskScope,
            {
              OR: [
                { title: contains(rawQuery) },
                { description: contains(rawQuery) },
                { tags: contains(rawQuery) },
                { project: { is: { name: contains(rawQuery) } } },
                { author: { is: { username: contains(rawQuery) } } },
                { assignee: { is: { username: contains(rawQuery) } } },
              ],
            },
          ],
        },
        include: {
          project: { select: { id: true, name: true } },
          author: { select: publicUserSelect },
          assignee: { select: publicUserSelect },
        },
      }),
      prisma.project.findMany({
        where: {
          AND: [
            projectScope,
            {
              OR: [
                { name: contains(rawQuery) },
                { description: contains(rawQuery) },
              ],
            },
          ],
        },
      }),
      prisma.user.findMany({
        where: {
          deactivatedAt: null,
          OR: [
            { username: contains(rawQuery) },
            { email: contains(rawQuery) },
            { jobTitle: contains(rawQuery) },
            { bio: contains(rawQuery) },
            {
              teamMemberships: {
                some: {
                  team: { teamName: contains(rawQuery) },
                },
              },
            },
          ],
        },
        select: {
          id: true,
          username: true,
          profilePictureUrl: true,
          email: true,
          jobTitle: true,
          bio: true,
          teamMemberships: {
            select: {
              team: {
                select: {
                  id: true,
                  teamName: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const rankedTasks = rankMatches(
      taskMatches,
      (task) => task.title,
      (task) =>
        scoreFields(
          [task.title],
          [
            task.description,
            task.tags,
            task.project.name,
            task.author?.username,
            task.assignee?.username,
          ],
          normalizedQuery,
        ),
    );

    const rankedProjects = rankMatches(
      projectMatches,
      (project) => project.name,
      (project) =>
        scoreFields(
          [project.name],
          [project.description],
          normalizedQuery,
        ),
    );

    const userRows = userMatches.map(({ teamMemberships, ...person }) => ({
      ...person,
      teams: teamMemberships
        .map((membership) => membership.team)
        .sort((a, b) => a.teamName.localeCompare(b.teamName)),
    }));

    const rankedUsers = rankMatches(
      userRows,
      (person) => person.username,
      (person) =>
        scoreFields(
          [person.username],
          [
            person.email,
            person.jobTitle,
            person.bio,
            ...person.teams.map((team) => team.teamName),
          ],
          normalizedQuery,
        ),
    );

    res.json({
      tasks: rankedTasks.slice(0, limit),
      projects: rankedProjects.slice(0, limit),
      users: rankedUsers.slice(0, limit),
      totals: {
        tasks: rankedTasks.length,
        projects: rankedProjects.length,
        users: rankedUsers.length,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: `Error performing search: ${message}` });
  }
};
