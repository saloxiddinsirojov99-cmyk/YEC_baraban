-- Safe non-destructive migration for global isolated visitor sessions
ALTER TABLE "Prize" ADD COLUMN IF NOT EXISTS "sessionId" TEXT NOT NULL DEFAULT 'default';
ALTER TABLE "DrawHistory" ADD COLUMN IF NOT EXISTS "sessionId" TEXT NOT NULL DEFAULT 'default';

CREATE INDEX IF NOT EXISTS "Prize_sessionId_createdAt_idx" ON "Prize"("sessionId", "createdAt");
CREATE INDEX IF NOT EXISTS "DrawHistory_sessionId_createdAt_idx" ON "DrawHistory"("sessionId", "createdAt" DESC);
