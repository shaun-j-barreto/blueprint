-- AlterTable
ALTER TABLE "Team" ADD COLUMN "description" TEXT;

-- CreateTable
CREATE TABLE "TeamMember" (
    "teamId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("teamId","userId")
);

-- CreateIndex
CREATE INDEX "TeamMember_userId_idx" ON "TeamMember"("userId");

-- Preserve existing single-team memberships before dropping User.teamId.
INSERT INTO "TeamMember" ("teamId", "userId")
SELECT "teamId", "userId"
FROM "User"
WHERE "teamId" IS NOT NULL
ON CONFLICT ("teamId", "userId") DO NOTHING;

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_teamId_fkey";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "teamId";

-- Remove duplicate project links before adding a uniqueness guarantee.
DELETE FROM "ProjectTeam" a
USING "ProjectTeam" b
WHERE a."teamId" = b."teamId"
  AND a."projectId" = b."projectId"
  AND a."id" > b."id";

-- CreateIndex
CREATE UNIQUE INDEX "ProjectTeam_teamId_projectId_key" ON "ProjectTeam"("teamId", "projectId");

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("userId") ON DELETE CASCADE ON UPDATE CASCADE;
