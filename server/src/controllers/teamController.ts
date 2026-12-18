import type { Request, Response } from "express";
import { prisma } from "../prisma.js";
import { currentUser } from "../middleware/auth.js";
import type {
  TeamCreateInput,
  TeamUpdateInput,
} from "../validation/schemas.js";

class TeamError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "TeamError";
    this.status = status;
  }
}

const teamUserSelect = {
  id: true,
  username: true,
  profilePictureUrl: true,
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
} as const;

type TeamUserRow = {
  teamMemberships: Array<{ team: { id: number; teamName: string } }>;
};

const flattenUserTeams = <T extends TeamUserRow>(user: T) => {
  const { teamMemberships, ...rest } = user;

  return {
    ...rest,
    teams: teamMemberships
      .map((membership) => membership.team)
      .sort((a, b) => a.teamName.localeCompare(b.teamName)),
  };
};

/**
 * Load teams in the API shape the dashboard expects. Members and leaders are
 * resolved from active users only, so deactivated accounts never linger in a
 * team roster even if a stale reference somehow remains.
 */
const loadTeams = async (teamId?: number) => {
  const [teams, activeUsers] = await Promise.all([
    prisma.team.findMany({
      where: teamId === undefined ? {} : { id: teamId },
      orderBy: { teamName: "asc" },
      include: {
        members: { select: { userId: true } },
        projectTeams: {
          include: {
            project: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.user.findMany({
      where: { deactivatedAt: null },
      select: teamUserSelect,
      orderBy: { username: "asc" },
    }),
  ]);

  const activeUsersById = new Map(
    activeUsers.map((user) => [user.id, flattenUserTeams(user)]),
  );

  return teams.map((team) => {
    const users = team.members
      .map((member) => activeUsersById.get(member.userId))
      .filter((user): user is NonNullable<typeof user> => Boolean(user))
      .sort((a, b) => a.username.localeCompare(b.username));

    const projects = Array.from(
      new Map(
        team.projectTeams.map((projectTeam) => [
          projectTeam.project.id,
          projectTeam.project,
        ]),
      ).values(),
    ).sort((a, b) => a.name.localeCompare(b.name));

    const productOwner =
      team.productOwnerUserId !== null
        ? activeUsersById.get(team.productOwnerUserId)
        : undefined;
    const projectManager =
      team.projectManagerUserId !== null
        ? activeUsersById.get(team.projectManagerUserId)
        : undefined;

    return {
      id: team.id,
      teamName: team.teamName,
      description: team.description,
      productOwnerUserId: productOwner?.id ?? null,
      projectManagerUserId: projectManager?.id ?? null,
      productOwnerUsername: productOwner?.username,
      projectManagerUsername: projectManager?.username,
      users,
      projects,
    };
  });
};

const normalizeDescription = (
  value: string | null | undefined,
): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

const assertUniqueTeamName = async (
  teamName: string,
  excludeTeamId: number | null,
): Promise<void> => {
  const duplicate = await prisma.team.findFirst({
    where: {
      teamName: { equals: teamName, mode: "insensitive" },
      ...(excludeTeamId !== null ? { NOT: { id: excludeTeamId } } : {}),
    },
    select: { id: true },
  });

  if (duplicate) {
    throw new TeamError("A team with that name already exists", 409);
  }
};

const assertActiveUsers = async (ids: number[]): Promise<void> => {
  const uniqueIds = Array.from(new Set(ids));
  if (uniqueIds.length === 0) return;

  const activeUsers = await prisma.user.count({
    where: { id: { in: uniqueIds }, deactivatedAt: null },
  });

  if (activeUsers !== uniqueIds.length) {
    throw new TeamError(
      "Team leaders and members must be active workspace members",
      400,
    );
  }
};

const assertProjectsExist = async (ids: number[]): Promise<void> => {
  const uniqueIds = Array.from(new Set(ids));
  if (uniqueIds.length === 0) return;

  const existingProjects = await prisma.project.count({
    where: { id: { in: uniqueIds } },
  });

  if (existingProjects !== uniqueIds.length) {
    throw new TeamError("One or more selected projects do not exist", 400);
  }
};

const handleTeamError = (res: Response, error: unknown, fallback: string) => {
  if (error instanceof TeamError) {
    res.status(error.status).json({ message: error.message });
    return;
  }

  const message = error instanceof Error ? error.message : "Unknown error";
  res.status(500).json({ message: `${fallback}: ${message}` });
};

const teamIdFrom = (req: Request): number | null => {
  const id = Number(req.params.teamId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const getTeams = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    res.json(await loadTeams());
  } catch (error: unknown) {
    handleTeamError(res, error, "Error retrieving teams");
  }
};

export const createTeam = async (
  req: Request,
  res: Response,
): Promise<void> => {
  currentUser(res);
  const body = req.body as TeamCreateInput;

  try {
    const teamName = body.name.trim();
    const description = normalizeDescription(body.description);
    const productOwnerUserId = body.productOwnerUserId ?? null;
    const projectManagerUserId = body.projectManagerUserId ?? null;
    const memberIds = Array.from(new Set(body.memberIds));
    const projectIds = Array.from(new Set(body.projectIds));

    await assertUniqueTeamName(teamName, null);
    await assertActiveUsers([
      ...memberIds,
      ...(productOwnerUserId !== null ? [productOwnerUserId] : []),
      ...(projectManagerUserId !== null ? [projectManagerUserId] : []),
    ]);
    await assertProjectsExist(projectIds);

    const team = await prisma.$transaction(async (tx) => {
      const created = await tx.team.create({
        data: {
          teamName,
          description,
          productOwnerUserId,
          projectManagerUserId,
        },
      });

      if (memberIds.length > 0) {
        await tx.teamMember.createMany({
          data: memberIds.map((userId) => ({
            teamId: created.id,
            userId,
          })),
          skipDuplicates: true,
        });
      }

      if (projectIds.length > 0) {
        await tx.projectTeam.createMany({
          data: projectIds.map((projectId) => ({
            teamId: created.id,
            projectId,
          })),
          skipDuplicates: true,
        });
      }

      return created;
    });

    const payload = (await loadTeams(team.id))[0];
    res.status(201).json(payload);
  } catch (error: unknown) {
    handleTeamError(res, error, "Error creating team");
  }
};

export const updateTeam = async (
  req: Request,
  res: Response,
): Promise<void> => {
  currentUser(res);
  const teamId = teamIdFrom(req);

  if (teamId === null) {
    res.status(400).json({ message: "Invalid team id" });
    return;
  }

  const body = req.body as TeamUpdateInput;

  try {
    const existing = await prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true },
    });

    if (!existing) {
      res.status(404).json({ message: "Team not found" });
      return;
    }

    const memberIds =
      body.memberIds !== undefined
        ? Array.from(new Set(body.memberIds))
        : undefined;
    const projectIds =
      body.projectIds !== undefined
        ? Array.from(new Set(body.projectIds))
        : undefined;

    if (body.name !== undefined) {
      await assertUniqueTeamName(body.name.trim(), teamId);
    }

    const userIdsToValidate: number[] = [];

    if (memberIds !== undefined) userIdsToValidate.push(...memberIds);
    if (
      body.productOwnerUserId !== undefined &&
      body.productOwnerUserId !== null
    ) {
      userIdsToValidate.push(body.productOwnerUserId);
    }
    if (
      body.projectManagerUserId !== undefined &&
      body.projectManagerUserId !== null
    ) {
      userIdsToValidate.push(body.projectManagerUserId);
    }
    await assertActiveUsers(userIdsToValidate);

    if (projectIds !== undefined) {
      await assertProjectsExist(projectIds);
    }

    const data: {
      teamName?: string;
      description?: string | null;
      productOwnerUserId?: number | null;
      projectManagerUserId?: number | null;
    } = {};

    if (body.name !== undefined) data.teamName = body.name.trim();
    if (body.description !== undefined) {
      data.description = normalizeDescription(body.description);
    }
    if (body.productOwnerUserId !== undefined) {
      data.productOwnerUserId = body.productOwnerUserId;
    }
    if (body.projectManagerUserId !== undefined) {
      data.projectManagerUserId = body.projectManagerUserId;
    }

    await prisma.$transaction(async (tx) => {
      if (Object.keys(data).length > 0) {
        await tx.team.update({ where: { id: teamId }, data });
      }

      // Membership is additive across teams: this only replaces rows for the
      // current team and never touches a user's other memberships.
      if (memberIds !== undefined) {
        if (memberIds.length === 0) {
          await tx.teamMember.deleteMany({ where: { teamId } });
        } else {
          await tx.teamMember.deleteMany({
            where: { teamId, userId: { notIn: memberIds } },
          });
          await tx.teamMember.createMany({
            data: memberIds.map((userId) => ({ teamId, userId })),
            skipDuplicates: true,
          });
        }
      }

      if (projectIds !== undefined) {
        if (projectIds.length === 0) {
          await tx.projectTeam.deleteMany({ where: { teamId } });
        } else {
          await tx.projectTeam.deleteMany({
            where: { teamId, projectId: { notIn: projectIds } },
          });
          await tx.projectTeam.createMany({
            data: projectIds.map((projectId) => ({ teamId, projectId })),
            skipDuplicates: true,
          });
        }
      }
    });

    const payload = (await loadTeams(teamId))[0];
    res.json(payload);
  } catch (error: unknown) {
    handleTeamError(res, error, "Error updating team");
  }
};

export const deleteTeam = async (
  req: Request,
  res: Response,
): Promise<void> => {
  currentUser(res);
  const teamId = teamIdFrom(req);

  if (teamId === null) {
    res.status(400).json({ message: "Invalid team id" });
    return;
  }

  try {
    const existing = await prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true },
    });

    if (!existing) {
      res.status(404).json({ message: "Team not found" });
      return;
    }

    await prisma.$transaction([
      prisma.teamMember.deleteMany({ where: { teamId } }),
      prisma.projectTeam.deleteMany({ where: { teamId } }),
      prisma.team.delete({ where: { id: teamId } }),
    ]);

    res.json({ message: "Team deleted", id: teamId });
  } catch (error: unknown) {
    handleTeamError(res, error, "Error deleting team");
  }
};
