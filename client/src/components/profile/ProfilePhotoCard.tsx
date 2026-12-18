"use client";

import AvatarCropDialog from "@/components/profile/AvatarCropDialog";
import { UserAvatar } from "@/components/UserAvatar";
import { cropImageToSquare, type CropPixels } from "@/lib/cropImage";
import { getApiErrorMessage } from "@/lib/utils";
import {
  useRemoveAvatarMutation,
  useUploadAvatarMutation,
  type Profile,
} from "@/state/api";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

const MAX_AVATAR_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ACCEPTED_EXTENSION = /\.(jpe?g|png|webp)$/i;

type StatusMessage = {
  tone: "success" | "error";
  text: string;
};

const ProfilePhotoCard = ({ profile }: { profile: Profile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [message, setMessage] = useState<StatusMessage | null>(null);
  const [uploadAvatar, { isLoading: isUploading }] = useUploadAvatarMutation();
  const [removeAvatar, { isLoading: isRemoving }] = useRemoveAvatarMutation();
  const isBusy = isUploading || isRemoving;

  const releaseObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );

  const closeCrop = () => {
    releaseObjectUrl();
    setCropSrc(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setMessage(null);

    const accepted =
      ACCEPTED_TYPES.has(file.type) || ACCEPTED_EXTENSION.test(file.name);

    if (!accepted) {
      setMessage({
        tone: "error",
        text: "Choose a JPEG, PNG or WebP image.",
      });
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setMessage({
        tone: "error",
        text: "Profile photos must be 10 MB or smaller.",
      });
      return;
    }

    releaseObjectUrl();
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setCropSrc(objectUrl);
  };

  const handleCropConfirm = async (pixels: CropPixels) => {
    if (!cropSrc) return;

    setMessage(null);

    try {
      const cropped = await cropImageToSquare(cropSrc, pixels);
      await uploadAvatar(cropped).unwrap();
      closeCrop();
      setMessage({ tone: "success", text: "Profile photo updated." });
    } catch (error) {
      closeCrop();
      setMessage({
        tone: "error",
        text: getApiErrorMessage(
          error,
          "Could not update your photo. Please try again.",
        ),
      });
    }
  };

  const handleRemove = async () => {
    setMessage(null);

    try {
      await removeAvatar().unwrap();
      setMessage({ tone: "success", text: "Profile photo removed." });
    } catch (error) {
      setMessage({
        tone: "error",
        text: getApiErrorMessage(
          error,
          "Could not remove your photo. Please try again.",
        ),
      });
    }
  };

  return (
    <section
      aria-labelledby="profile-photo-heading"
      aria-busy={isBusy}
      className="bp-panel p-5"
    >
      <p className="bp-eyebrow">Profile photo</p>
      <h2
        id="profile-photo-heading"
        className="text-brand-900 mt-1 text-base font-semibold"
      >
        Your photo
      </h2>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <UserAvatar
          user={{
            username: profile.username,
            profilePictureUrl: profile.profilePictureUrl,
          }}
          size="3xl"
          title={profile.username}
          alt={`${profile.username}'s profile photo`}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              className="bg-brand-900 text-brand-100 hover:bg-brand-800 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isUploading
                ? "Uploading…"
                : profile.profilePictureUrl
                  ? "Change photo"
                  : "Upload photo"}
            </button>

            {profile.profilePictureUrl && (
              <button
                type="button"
                onClick={() => void handleRemove()}
                disabled={isBusy}
                className="border-brand-500 bg-brand-100 text-brand-800 hover:bg-brand-300 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRemoving ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isRemoving ? "Removing…" : "Remove"}
              </button>
            )}
          </div>

          <p className="text-brand-700 mt-2 text-[11px] leading-relaxed">
            JPEG, PNG or WebP, up to 10 MB. You&apos;ll crop it to a square
            before uploading. Without a photo, your initials are shown.
          </p>

          {message && (
            <p
              role={message.tone === "error" ? "alert" : "status"}
              aria-live={message.tone === "error" ? "assertive" : "polite"}
              className={`mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed font-medium ${
                message.tone === "error"
                  ? "text-red-600 dark:text-red-400"
                  : "text-brand-800"
              }`}
            >
              {message.tone === "error" ? (
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                  aria-hidden="true"
                />
              )}
              {message.text}
            </p>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose a profile photo"
      />

      <AvatarCropDialog
        imageSrc={cropSrc}
        busy={isUploading}
        onCancel={closeCrop}
        onConfirm={(pixels) => void handleCropConfirm(pixels)}
      />
    </section>
  );
};

export default ProfilePhotoCard;
