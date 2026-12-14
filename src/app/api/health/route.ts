import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const envConfigured = {
    databaseUrl: Boolean(process.env.DATABASE_URL),
    sessionSecret: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16),
  };

  let dbConnected = false;
  let tablesReady = false;
  let dbError: string | null = null;

  if (envConfigured.databaseUrl) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbConnected = true;

      await prisma.prize.count();
      await prisma.drawHistory.count();
      tablesReady = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Database check failed";
    }
  } else {
    dbError = "DATABASE_URL is not configured";
  }

  const healthy = dbConnected && tablesReady;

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
