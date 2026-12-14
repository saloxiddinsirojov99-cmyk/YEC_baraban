import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveVisitorSession } from "@/lib/visitor-session";

export async function GET() {
  const { sessionId, cookieOptions } = await resolveVisitorSession();

  const history = await prisma.drawHistory.findMany({
    where: { sessionId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const response = NextResponse.json({ history });
  if (cookieOptions) response.cookies.set(cookieOptions);
  return response;
}
