-- Apply after the existing schema migration. Existing users must be backfilled before
-- enforcing the new required authentication columns in a production database.
ALTER TABLE "User" ADD COLUMN "username" VARCHAR(32);
ALTER TABLE "User" ADD COLUMN "passwordHash" VARCHAR(255);
ALTER TABLE "User" ADD COLUMN "profileImageUrl" VARCHAR(2048);

-- Backfill legacy users with unique, non-loginable placeholders, then require an
-- administrator-driven password reset before they can use password authentication.
UPDATE "User"
SET "username" = 'legacy_' || "id",
    "passwordHash" = 'RESET_REQUIRED'
WHERE "username" IS NULL OR "passwordHash" IS NULL;

ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;
ALTER TABLE "User" ALTER COLUMN "passwordHash" SET NOT NULL;
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

CREATE TABLE "RefreshToken" (
    "id" TEXT NOT NULL,
    "tokenHash" CHAR(64) NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "replacedById" TEXT,
    "userAgent" VARCHAR(512),
    "ipAddress" VARCHAR(64),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");
CREATE INDEX "RefreshToken_userId_expiresAt_idx" ON "RefreshToken"("userId", "expiresAt");
CREATE INDEX "RefreshToken_expiresAt_idx" ON "RefreshToken"("expiresAt");
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
