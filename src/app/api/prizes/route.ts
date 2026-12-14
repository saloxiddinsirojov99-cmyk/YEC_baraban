import { NextRequest, NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Avtorizatsiya talab qilinadi." }, { status: 401 });
  }

  const prizes = await prisma.prize.findMany({
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ prizes });
}

interface PrizeInput {
  name?: unknown;
  count?: unknown;
}

export async function POST(request: NextRequest) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Avtorizatsiya talab qilinadi." }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Noto'g'ri ma'lumot formati." }, { status: 400 });
    }

    const rawItems: PrizeInput[] = Array.isArray(body.prizes)
      ? body.prizes
      : [{ name: body.name, count: body.count }];

    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Kamida bitta sovg'a kiriting." }, { status: 400 });
    }

    const validated: { name: string; initialCount: number; remainingCount: number }[] = [];
    for (const item of rawItems) {
      const name = typeof item?.name === "string" ? item.name.trim() : "";
      const count = Number(item?.count);
      if (!name || name.length > 80) {
        return NextResponse.json(
          { error: "Har bir sovg'a nomi 1 dan 80 belgigacha bo'lishi kerak." },
          { status: 400 }
        );
      }
      if (!Number.isInteger(count) || count < 1 || count > 10000) {
        return NextResponse.json(
          { error: `"${name}" uchun count 1 dan katta butun son bo'lishi kerak.` },
          { status: 400 }
        );
      }
      validated.push({
        name,
        initialCount: count,
        remainingCount: count,
      });
    }

    const created = await prisma.$transaction(
      validated.map((data) => prisma.prize.create({ data }))
    );

    return NextResponse.json({ prizes: created }, { status: 201 });
  } catch (error) {
    console.error("Create prize error:", error);
    return NextResponse.json({ error: "Sovg'a qo'shishda xatolik." }, { status: 500 });
  }
}
