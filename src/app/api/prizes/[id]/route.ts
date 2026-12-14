import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveVisitorSession } from "@/lib/visitor-session";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { sessionId, cookieOptions } = await resolveVisitorSession();

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Noto'g'ri ma'lumot." }, { status: 400 });
    }

    const existing = await prisma.prize.findFirst({
      where: { id, sessionId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Sovg'a topilmadi." }, { status: 404 });
    }

    const data: { name?: string; remainingCount?: number; initialCount?: number } = {};

    if (body.name !== undefined) {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!name || name.length > 80) {
        return NextResponse.json(
          { error: "Sovg'a nomi 1 dan 80 belgigacha bo'lishi kerak." },
          { status: 400 }
        );
      }
      data.name = name;
    }

    const countInput = body.remainingCount ?? body.count;
    if (countInput !== undefined) {
      const count = Number(countInput);
      if (!Number.isInteger(count) || count < 0 || count > 10000) {
        return NextResponse.json(
          { error: "Count 0 yoki undan katta butun son bo'lishi kerak." },
          { status: 400 }
        );
      }
      data.remainingCount = count;
      if (count > existing.initialCount) {
        data.initialCount = count;
      }
    }

    const updated = await prisma.prize.update({
      where: { id: existing.id },
      data,
    });

    const response = NextResponse.json({ prize: updated });
    if (cookieOptions) response.cookies.set(cookieOptions);
    return response;
  } catch (error) {
    console.error("Update prize error:", error);
    return NextResponse.json({ error: "Sovg'ani yangilashda xatolik." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { sessionId, cookieOptions } = await resolveVisitorSession();

  try {
    const { id } = await context.params;
    const existing = await prisma.prize.findFirst({
      where: { id, sessionId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Sovg'a topilmadi." }, { status: 404 });
    }

    await prisma.prize.delete({ where: { id: existing.id } });
    const response = NextResponse.json({ ok: true });
    if (cookieOptions) response.cookies.set(cookieOptions);
    return response;
  } catch (error) {
    console.error("Delete prize error:", error);
    return NextResponse.json({ error: "Sovg'ani o'chirishda xatolik." }, { status: 500 });
  }
}
