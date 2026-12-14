import { NextRequest, NextResponse } from "next/server";
import { executeAtomicSpin, NoPrizesAvailableError } from "@/lib/draw";
import { prisma } from "@/lib/prisma";
import { resolveVisitorSession } from "@/lib/visitor-session";

export async function POST(request: NextRequest) {
  const { sessionId, cookieOptions } = await resolveVisitorSession();

  try {
    const body = await request.json().catch(() => ({}));
    const allowRepeat = Boolean(body?.allowRepeat);

    const result = await executeAtomicSpin(prisma, sessionId, allowRepeat);
    const response = NextResponse.json(result);
    if (cookieOptions) response.cookies.set(cookieOptions);
    return response;
  } catch (error) {
    if (error instanceof NoPrizesAvailableError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Draw spin error:", error);
    return NextResponse.json(
      { error: "Barabanni aylantirishda server xatoligi." },
      { status: 500 }
    );
  }
}
