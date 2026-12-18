import type { Request, Response } from "express";
import { prisma } from "../prisma.js";
import {
  directoryUserSelect,
  selfProfileSelect,
} from "../lib/access.js";
import {
  AvatarError,
  avatarUrlFor,
  processAvatarImage,
} from "../lib/avatars.js";
import { currentUser } from "../middleware/auth.js";
import type {
  OnboardingInput,
  ProfileUpdateInput,
} from "../validation/schemas.js";

type TeamSummary = { id: number; teamName: string };
type WithTeamMemberships = { teamMemberships: Array<{ team: TeamSummary }> };

/** Flatten the membership join rows into the API's `teams` summary list. */
const flattenTeams = <T extends WithTeamMemberships>(row: T) => {
  const { teamMemberships, ...rest } = row;

  return {
    ...rest,
    teams: teamMemberships
      .map((membership) => membership.team)
      .sort((a, b) => a.teamName.localeCompare(b.teamName)),
  };
};

/**
 * Workspace directory, readable by every signed-in teammate. The email is
 * included because person cards render it; role and audit columns stay out.
 */
export const getUsers = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      where: { deactivatedAt: null },
      select: directoryUserSelect,
      orderBy: { username: "asc" },
    });
    res.json(users.map(flattenTeams));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: `Error retrieving users: ${message}` });
  }
};

const loadSelfProfile = async (userId: number) => {
  const profile = await prisma.user.findUnique({
    where: { id: userId },
    select: selfProfileSelect,
  });

  return profile ? flattenTeams(profile) : null;
};

/** Own profile, including read-only account details. */
export const getMyProfile = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const actor = currentUser(res);

  try {
    const profile = await loadSelfProfile(actor.id);

    if (!profile) {
      res.status(404).json({ message: "Profile not found" });
      return;
    }

    res.json(profile);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: `Error retrieving your profile: ${message}` });
  }
};

const optionalProfileText = (value: string | null): string | null =>
  value === null || value === "" ? null : value;

/** Updates the signed-in user's self-editable profile fields. */
export const updateMe = async (req: Request, res: Response): Promise<void> => {
  const actor = currentUser(res);
  const body = req.body as ProfileUpdateInput;
  const data: { jobTitle?: string | null; bio?: string | null } = {};

  if (body.jobTitle !== undefined) {
    data.jobTitle = optionalProfileText(body.jobTitle);
  }

  if (body.bio !== undefined) {
    data.bio = optionalProfileText(body.bio);
  }

  if (Object.keys(data).length === 0) {
    res.status(400).json({ message: "No valid fields provided to update" });
    return;
  }

  try {
    const updated = await prisma.user.update({
      where: { id: actor.id },
      data,
      select: selfProfileSelect,
    });

    res.json(flattenTeams(updated));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: `Error updating your profile: ${message}` });
  }
};

/** Replaces the signed-in user's photo with a normalised upload. */
export const updateAvatar = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const actor = currentUser(res);
  const file = req.file;

  if (!file) {
    res.status(400).json({ message: "Choose a photo to upload" });
    return;
  }

  try {
    const processed = await processAvatarImage(file.buffer);
    const profilePictureUrl = avatarUrlFor(actor.id, processed.version);

    await prisma.$transaction([
      prisma.userAvatar.upsert({
        where: { userId: actor.id },
        create: {
          userId: actor.id,
          data: processed.data,
          mimeType: processed.mimeType,
          version: processed.version,
        },
        update: {
          data: processed.data,
          mimeType: processed.mimeType,
          version: processed.version,
        },
      }),
      prisma.user.update({
        where: { id: actor.id },
        data: { profilePictureUrl },
      }),
    ]);

    const profile = await loadSelfProfile(actor.id);

    if (!profile) {
      res.status(404).json({ message: "Profile not found" });
      return;
    }

    res.json(profile);
  } catch (error: unknown) {
    if (error instanceof AvatarError) {
      res.status(error.status).json({ message: error.message });
      return;
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: `Error updating your photo: ${message}` });
  }
};

/** Removes the signed-in user's photo; repeated calls stay successful. */
export const deleteAvatar = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const actor = currentUser(res);

  try {
    await prisma.$transaction([
      prisma.userAvatar.deleteMany({ where: { userId: actor.id } }),
      prisma.user.update({
        where: { id: actor.id },
        data: { profilePictureUrl: null },
      }),
    ]);

    const profile = await loadSelfProfile(actor.id);

    if (!profile) {
      res.status(404).json({ message: "Profile not found" });
      return;
    }

    res.json(profile);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: `Error removing your photo: ${message}` });
  }
};

/** Streams an uploaded avatar to any signed-in workspace member. */
export const getAvatarFile = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(404).json({ message: "Profile photo not found" });
    return;
  }

  try {
    const avatar = await prisma.userAvatar.findUnique({ where: { userId } });

    if (!avatar) {
      res.status(404).json({ message: "Profile photo not found" });
      return;
    }

    res.setHeader("Content-Type", avatar.mimeType);
    res.setHeader("Content-Length", String(avatar.data.length));
    // The version query string changes on replace, so this version is
    // immutable. Private keeps authenticated content out of shared caches.
    res.setHeader("Cache-Control", "private, max-age=31536000, immutable");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.send(Buffer.from(avatar.data));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res
      .status(500)
      .json({ message: `Error retrieving profile photo: ${message}` });
  }
};

/**
 * Completes the first-run screen. Idempotent: submitting twice only refreshes
 * the username and leaves the original completion time intact.
 */
export const completeOnboarding = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const actor = currentUser(res);
  const body = req.body as OnboardingInput;
  const data: { username?: string } = {};

  if (body.username !== undefined) {
    data.username = body.username;
  }

  try {
    if (data.username !== undefined) {
      const taken = await prisma.user.findFirst({
        where: { username: data.username, NOT: { id: actor.id } },
        select: { id: true },
      });

      if (taken) {
        res.status(409).json({ message: "That username is already taken" });
        return;
      }
    }

    const updated = await prisma.user.update({
      where: { id: actor.id },
      data: {
        ...data,
        // First completion wins; later edits only refresh display fields.
        ...(actor.onboardedAt === null ? { onboardedAt: new Date() } : {}),
      },
      select: selfProfileSelect,
    });

    res.json(flattenTeams(updated));
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      (error as { code?: string }).code === "P2002"
    ) {
      res.status(409).json({ message: "That username is already taken" });
      return;
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    res
      .status(500)
      .json({ message: `Error completing onboarding: ${message}` });
  }
};
