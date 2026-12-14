import { NextRequest, NextResponse } from "next/server";
import {
  authenticateAdmin,
  getSessionCookieOptions,
  normalizePhone,
  signSessionToken,
} from "@/lib/auth";
import {
  checkLoginRateLimit,
  recordFailedLogin,
  resetLoginRateLimit,
} from "@/lib/rate-limit";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") ?? "local";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const phone = typeof body?.phone === "string" ? body.phone : "";
    const password = typeof body?.password === "string" ? body.password : "";

    const normalizedPhone = normalizePhone(phone);
    const rateKey = `${getClientIp(request)}:${normalizedPhone || "anon"}`;
    const rate = checkLoginRateLimit(rateKey);

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Juda ko'p noto'g'ri urinish. ${rate.retryAfterSeconds} soniyadan so'ng qayta urinib ko'ring.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    if (!normalizedPhone || !password) {
      return NextResponse.json(
        { error: "Telefon raqami va parolni kiriting." },
        { status: 400 }
      );
    }

    const admin = await authenticateAdmin(normalizedPhone, password);
    if (!admin) {
      recordFailedLogin(rateKey);
      return NextResponse.json(
        { error: "Telefon raqami yoki parol noto'g'ri." },
        { status: 401 }
      );
    }

    resetLoginRateLimit(rateKey);

    const token = await signSessionToken({
      sub: admin.id,
      phone: admin.phone,
    });

    const response = NextResponse.json({
      ok: true,
      admin: {
        id: admin.id,
        phone: admin.phone,
      },
    });

    response.cookies.set(getSessionCookieOptions(token));
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Serverda xatolik yuz berdi. Qayta urinib ko'ring." },
      { status: 500 }
    );
  }
}
