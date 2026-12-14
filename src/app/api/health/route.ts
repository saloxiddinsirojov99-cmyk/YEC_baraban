import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const envConfigured = {
    databaseUrl: Boolean(process.env.DATABASE_URL),
    adminPhone: Boolean(process.env.ADMIN_PHONE),
    adminPasswordHash: Boolean(process.env.ADMIN_PASSWORD_HASH),
    sessionSecret: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16),
  };

  let dbConnected = false;
  let tablesReady = false;
  let dbError: string | null = null;

  if (envConfigured.databaseUrl) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbConnected = true;

      // Verify core tables exist
      await prisma.admin.count();
      await prisma.prize.count();
      await prisma.drawHistory.count();
      tablesReady = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Database check failed";
    }
  } else {
    dbError = "DATABASE_URL is not configured";
  }

  const healthy =
    dbConnected &&
    tablesReady &&
    envConfigured.adminPhone &&
    envConfigured.adminPasswordHash &&
    envConfigured.sessionSecret;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      dbConnected,
      tablesReady,
      envConfigured,
      ...(dbError ? { error: dbError } : {}),
    },
    { status: healthy ? 200 : 503 }
  );
}
