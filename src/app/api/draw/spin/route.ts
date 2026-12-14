import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { executeAtomicSpin, NoPrizesAvailableError } from "@/lib/draw";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Avtorizatsiya talab qilinadi." }, { status: 401 });
  }

  try {
    const result = await executeAtomicSpin(prisma);
    return NextResponse.json(result);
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
