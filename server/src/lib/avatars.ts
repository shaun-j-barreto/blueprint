import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import sharp, { type Metadata } from "sharp";

export const MAX_AVATAR_BYTES = 10 * 1024 * 1024; // 10 MB upload cap
export const AVATAR_SIZE = 512;
export const AVATAR_MIME_TYPE = "image/webp";

const AVATAR_INPUT_FORMATS = new Set(["jpeg", "png", "webp"]);
const MAX_AVATAR_INPUT_PIXELS = 40_000_000;

/** Error type whose message is safe to return to the client. */
export class AvatarError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "AvatarError";
    this.status = status;
  }
}

export type ProcessedAvatar = {
  data: Uint8Array<ArrayBuffer>;
  mimeType: string;
  version: string;
};

/**
 * Validate the decoded image, not the client-supplied MIME type or filename,
 * then normalise it to a small square WebP. Sharp strips EXIF/GPS metadata by
 * default and `rotate()` applies the EXIF orientation before resizing.
 */
export const processAvatarImage = async (
  buffer: Buffer,
): Promise<ProcessedAvatar> => {
  let metadata: Metadata;

  try {
    metadata = await sharp(buffer, {
      limitInputPixels: MAX_AVATAR_INPUT_PIXELS,
      failOn: "error",
    }).metadata();
  } catch {
    throw new AvatarError("That file isn't a valid image", 400);
  }

  if (!metadata.format || !AVATAR_INPUT_FORMATS.has(metadata.format)) {
    throw new AvatarError(
      "Profile photos must be JPEG, PNG or WebP images",
      415,
    );
  }

  if (!metadata.width || !metadata.height) {
    throw new AvatarError("That file isn't a valid image", 400);
  }

  try {
    const output = await sharp(buffer, {
      limitInputPixels: MAX_AVATAR_INPUT_PIXELS,
      failOn: "error",
    })
      .rotate()
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover" })
      .webp({ quality: 82 })
      .toBuffer();

    const data = new Uint8Array(output.byteLength);
    data.set(output);

    return { data, mimeType: AVATAR_MIME_TYPE, version: randomUUID() };
  } catch {
    throw new AvatarError("That file isn't a valid image", 400);
  }
};

/** Browser-ready URL; the version query string busts caches on replacement. */
export const avatarUrlFor = (userId: number, version: string): string =>
  `/backend/users/${userId}/avatar?v=${encodeURIComponent(version)}`;

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_AVATAR_BYTES,
    files: 1,
  },
}).single("avatar");

/**
 * Parse one `avatar` file from multipart input and translate Multer failures
 * into profile-specific JSON. The app-level handler describes attachment
 * limits, which would be misleading here.
 */
export const uploadAvatarImage = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  avatarUpload(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        res.status(413).json({
          message: `Profile photos must be ${
            MAX_AVATAR_BYTES / (1024 * 1024)
          } MB or smaller`,
        });
        return;
      }

      if (
        error.code === "LIMIT_FILE_COUNT" ||
        error.code === "LIMIT_UNEXPECTED_FILE"
      ) {
        res.status(400).json({
          message: "Upload one image in the avatar field",
        });
        return;
      }

      res.status(400).json({ message: "Could not read that upload" });
      return;
    }

    next(error);
  });
};
