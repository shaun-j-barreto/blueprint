import { Router } from "express";
import {
  createTeam,
  deleteTeam,
  getTeams,
  updateTeam,
} from "../controllers/teamController.js";
import {
  requireAuth,
  requireWorkspaceRole,
} from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { teamCreateSchema, teamUpdateSchema } from "../validation/schemas.js";

const router = Router();

const canManageTeams = [
  requireAuth,
  requireWorkspaceRole("OWNER", "ADMIN"),
] as const;

router.get("/", requireAuth, getTeams);

router.post(
  "/",
  ...canManageTeams,
  validateBody(teamCreateSchema),
  createTeam,
);

router.patch(
  "/:teamId",
  ...canManageTeams,
  validateBody(teamUpdateSchema),
  updateTeam,
);

router.delete("/:teamId", ...canManageTeams, deleteTeam);

export default router;
