import { z } from "zod";

/**
 * Request schemas. Multipart fields arrive as strings, so ids, points and
 * dates accept both their JSON and form-data spellings.
 */

const nullableText = z.union([z.string(), z.null()]);

const optionalId = z
  .union([z.literal(""), z.null(), z.coerce.number().int().positive()])
  .optional();

const optionalPoints = z
  .union([z.literal(""), z.null(), z.coerce.number().int().min(0)])
  .optional();

const dateInput = z
  .union([z.string(), z.null()])
  .optional()
  .refine(
    (value) =>
      value === undefined ||
      value === null ||
      value === "" ||
      !Number.isNaN(new Date(value).getTime()),
    "Invalid date",
  );

export const projectCreateSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: nullableText.optional(),
  startDate: dateInput,
  endDate: dateInput,
});

export const taskCreateSchema = z.object({
  title: z.string().min(1, "Title is required"),
  projectId: z.coerce.number().int().positive("Invalid projectId"),
  assignedUserId: optionalId,
  description: nullableText.optional(),
  status: nullableText.optional(),
  priority: nullableText.optional(),
  tags: nullableText.optional(),
  startDate: dateInput,
  dueDate: dateInput,
  points: optionalPoints,
});

export const taskUpdateSchema = z.object({
  title: z.string().min(1, "Title cannot be empty").optional(),
  description: nullableText.optional(),
  status: nullableText.optional(),
  priority: nullableText.optional(),
  tags: nullableText.optional(),
  startDate: dateInput,
  dueDate: dateInput,
  points: optionalPoints,
  // Accepted so the API can answer 403 (not 400) when a non-admin tries to
  // change the author. The controller ignores it for everyone else.
  authorUserId: optionalId,
  assignedUserId: optionalId,
});

export const taskStatusSchema = z.object({
  status: z.string().min(1, "Status is required"),
});

export const searchQuerySchema = z.object({
  query: z
    .string({ error: "Search must be at least 2 characters" })
    .trim()
    .min(2, "Search must be at least 2 characters")
    .max(100, "Search must be 100 characters or fewer"),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Limit must be between 1 and 50")
    .max(50, "Limit must be between 1 and 50")
    .optional(),
});

export const projectIdQuerySchema = z.object({
  projectId: z
    .union([z.literal(""), z.coerce.number().int().positive("Invalid projectId")])
    .optional(),
});

/* ---------------------------------------------------------------- workspace */

export const workspaceRoleSchema = z.enum([
  "OWNER",
  "ADMIN",
  "MEMBER",
  "VIEWER",
]);

/** Invitations may not mint owners: ownership is transferred, never emailed. */
export const invitationWorkspaceRoleSchema = z.enum([
  "ADMIN",
  "MEMBER",
  "VIEWER",
]);

export const projectRoleSchema = z.enum(["MANAGER", "CONTRIBUTOR", "VIEWER"]);

export const memberRoleSchema = z.object({
  role: workspaceRoleSchema,
});

export const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be between 3 and 40 characters")
  .max(40, "Username must be between 3 and 40 characters")
  .regex(
    /^[A-Za-z0-9][A-Za-z0-9 ._-]*$/,
    "Username can only use letters, numbers, spaces, dots, dashes, and underscores",
  );

const profileTextSchema = (max: number, message: string) =>
  z
    .union([z.string().trim().max(max, message), z.null()])
    .optional();

/**
 * Only self-editable profile fields belong here. Strict so attempts to send
 * username, role, email or a photo URL fail instead of being silently dropped.
 */
export const profileUpdateSchema = z
  .object({
    jobTitle: profileTextSchema(
      80,
      "Job title must be 80 characters or fewer",
    ),
    bio: profileTextSchema(300, "Bio must be 300 characters or fewer"),
  })
  .strict();

// Onboarding keeps its existing one-time username step. Photos are added from
// the profile page, never as an arbitrary URL during first-run setup.
export const onboardingSchema = z
  .object({
    username: usernameSchema.optional(),
  })
  .strict();

const teamNameSchema = z
  .string()
  .trim()
  .min(2, "Team name must be between 2 and 50 characters")
  .max(50, "Team name must be between 2 and 50 characters");

const teamIdListSchema = z
  .array(z.coerce.number().int().positive("Invalid id in selection"))
  .max(200, "Too many selected items");

const teamDescriptionSchema = z
  .union([
    z
      .string()
      .trim()
      .max(240, "Description must be 240 characters or fewer"),
    z.null(),
  ])
  .optional();

const teamLeaderIdSchema = z
  .union([z.null(), z.coerce.number().int().positive()])
  .optional();

export const teamCreateSchema = z
  .object({
    name: teamNameSchema,
    description: teamDescriptionSchema,
    productOwnerUserId: teamLeaderIdSchema,
    projectManagerUserId: teamLeaderIdSchema,
    memberIds: teamIdListSchema.default([]),
    projectIds: teamIdListSchema.default([]),
  })
  .strict();

// PATCH semantics: omitted fields stay unchanged; explicit null clears a
// leader/description and an empty array clears that selection.
export const teamUpdateSchema = z
  .object({
    name: teamNameSchema.optional(),
    description: teamDescriptionSchema,
    productOwnerUserId: teamLeaderIdSchema,
    projectManagerUserId: teamLeaderIdSchema,
    memberIds: teamIdListSchema.optional(),
    projectIds: teamIdListSchema.optional(),
  })
  .strict()
  .refine((value) => Object.values(value).some((entry) => entry !== undefined), {
    message: "No valid fields provided to update",
  });

export const invitationEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .refine(
    (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    "Enter a valid email address",
  );

export const invitationCreateSchema = z.object({
  email: invitationEmailSchema,
  role: invitationWorkspaceRoleSchema.default("MEMBER"),
  projects: z
    .array(
      z.object({
        projectId: z.coerce.number().int().positive("Invalid projectId"),
        role: projectRoleSchema.default("CONTRIBUTOR"),
      }),
    )
    .max(50)
    .default([]),
});

export const projectMemberUpsertSchema = z.object({
  role: projectRoleSchema,
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type TaskCreateInput = z.infer<typeof taskCreateSchema>;
export type TaskUpdateInput = z.infer<typeof taskUpdateSchema>;
export type TaskStatusInput = z.infer<typeof taskStatusSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type TeamCreateInput = z.infer<typeof teamCreateSchema>;
export type TeamUpdateInput = z.infer<typeof teamUpdateSchema>;
export type InvitationCreateInput = z.infer<typeof invitationCreateSchema>;
export type MemberRoleInput = z.infer<typeof memberRoleSchema>;
export type ProjectMemberUpsertInput = z.infer<
  typeof projectMemberUpsertSchema
>;
