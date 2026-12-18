import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  completeOnboarding,
  deleteAvatar,
  getAvatarFile,
  getMyProfile,
  getUsers,
  updateAvatar,
  updateMe,
} from "../controllers/userController.js";
import { uploadAvatarImage } from "../lib/avatars.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  onboardingSchema,
  profileUpdateSchema,
} from "../validation/schemas.js";

const router = Router();

const avatarUploadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many photo uploads, please try again shortly" },
});

router.get("/", requireAuth, getUsers);

router.get("/me", requireAuth, getMyProfile);

router.patch("/me", requireAuth, validateBody(profileUpdateSchema), updateMe);

router.post(
  "/me/avatar",
  requireAuth,
  avatarUploadLimiter,
  uploadAvatarImage,
  updateAvatar,
);

router.delete("/me/avatar", requireAuth, deleteAvatar);

router.post(
  "/me/onboarding",
  requireAuth,
  validateBody(onboardingSchema),
  completeOnboarding,
);

router.get("/:userId/avatar", requireAuth, getAvatarFile);

export default router;
