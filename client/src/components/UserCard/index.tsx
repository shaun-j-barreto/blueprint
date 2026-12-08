import { User } from "@/state/api";
import Image from "next/image";
import React from "react";

type Props = {
    user: User;
};

const UserCard = ({ user }: Props) => {
    // Generate an initial for the avatar fallback
    const initial = user.username ? user.username.charAt(0).toUpperCase() : "?";

    return (
        <div className="border-brand-500 bg-brand-200 hover:border-brand-900 flex items-center gap-4 border p-5 transition-colors">
            {/* Avatar Section */}
            <div className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-600 bg-brand-200">
                {user.profilePictureUrl ? (
                    <Image
                        src={`https://bp-s3-images.s3.us-east-1.amazonaws.com/${user.profilePictureUrl}`}
                        alt={`${user.username}'s profile`}
                        fill
                        className="object-cover"
                        sizes="48px"
                    />
                ) : (
                    <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                        {initial}
                    </span>
                )}
            </div>

            {/* Typography Section */}
            <div className="min-w-0 flex-1">
                <h3 className="text-brand-900 truncate text-base font-semibold">
                    {user.username}
                </h3>
                <p className="text-brand-800 truncate text-sm">{user.email}</p>
            </div>
        </div>
    );
};

export default UserCard;
