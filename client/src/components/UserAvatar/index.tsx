"use client";

import Image from "next/image";
import { User as UserIcon } from "lucide-react";
import { useState } from "react";

export type AvatarSize =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl";

const AVATAR_SIZES: Record<AvatarSize, { box: string; px: number }> = {
  xs: { box: "h-[18px] w-[18px] text-[8px]", px: 20 },
  sm: { box: "h-6 w-6 text-[9px]", px: 24 },
  md: { box: "h-7 w-7 text-[10px]", px: 28 },
  lg: { box: "h-8 w-8 text-[11px]", px: 32 },
  xl: { box: "h-14 w-14 text-sm", px: 56 },
  "2xl": { box: "h-16 w-16 text-base", px: 64 },
  "3xl": { box: "h-24 w-24 text-2xl", px: 96 },
};

const initialsFor = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

type AvatarUser = {
  username?: string | null;
  profilePictureUrl?: string | null;
};

type UserAvatarProps = {
  user?: AvatarUser;
  size?: AvatarSize;
  title?: string;
  className?: string;
  alt?: string;
  /** Hide from assistive tech when an adjacent label already names the user. */
  decorative?: boolean;
};

/**
 * The single avatar renderer for the dashboard. Stored photo URLs are already
 * browser-ready; the image loads directly (unoptimized) so the browser sends
 * the session cookie to the authenticated avatar endpoint. A missing or
 * broken image falls back to initials until a new URL appears.
 */
export const UserAvatar = ({
  user,
  size = "sm",
  title,
  className = "",
  alt,
  decorative = false,
}: UserAvatarProps) => {
  const name = user?.username?.trim();
  const src = user?.profilePictureUrl?.trim() || null;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && failedSrc !== src);
  const { box, px } = AVATAR_SIZES[size];
  const label = alt ?? (name ? `${name}'s profile photo` : "User");

  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
      title={title ?? name}
      className={`bg-brand-400 text-brand-800 relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border font-semibold uppercase ${box} ${
        name ? "border-brand-500" : "border-brand-600 border-dashed"
      } ${className}`}
    >
      {name ? (
        <span aria-hidden="true">{initialsFor(name)}</span>
      ) : (
        <UserIcon className="h-3 w-3" aria-hidden="true" />
      )}

      {showImage && src && (
        <Image
          key={src}
          src={src}
          alt=""
          width={px}
          height={px}
          unoptimized
          onError={() => setFailedSrc(src)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </span>
  );
};
