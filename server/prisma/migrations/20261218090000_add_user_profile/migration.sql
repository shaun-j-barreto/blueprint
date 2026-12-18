-- AlterTable
ALTER TABLE "User" ADD COLUMN "jobTitle" TEXT,
ADD COLUMN "bio" TEXT;

-- Legacy avatars were arbitrary URLs or local filenames. Profile photos are
-- now uploaded, stored in UserAvatar and served by the API, so old values
-- would render as broken images. Start those users from their initials.
UPDATE "User" SET "profilePictureUrl" = NULL WHERE "profilePictureUrl" IS NOT NULL;

-- CreateTable
CREATE TABLE "UserAvatar" (
    "userId" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "mimeType" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserAvatar_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "UserAvatar" ADD CONSTRAINT "UserAvatar_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("userId") ON DELETE CASCADE ON UPDATE CASCADE;
