import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  SessionPayload,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session-token";

export function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/[\s()-]/g, "").trim();
  if (cleaned.startsWith("998") && cleaned.length === 12) {
    return `+${cleaned}`;
  }
  return cleaned;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;

  try {
    const expected = Buffer.from(hashHex, "hex");
    const actual = crypto.scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export async function authenticateAdmin(phoneInput: string, passwordInput: string) {
  const phone = normalizePhone(phoneInput);
  if (!phone || !passwordInput) return null;

  const envPhone = process.env.ADMIN_PHONE ? normalizePhone(process.env.ADMIN_PHONE) : null;
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim() || null;

  // Check database Admin record first
  let admin = await prisma.admin.findUnique({ where: { phone } });

  // Bootstrap single admin from environment variables if not yet seeded in DB
  if (!admin && envPhone && envHash && phone === envPhone) {
    const existingCount = await prisma.admin.count();
    if (existingCount === 0 && verifyPassword(passwordInput, envHash)) {
      admin = await prisma.admin.create({
        data: {
          phone: envPhone,
          passwordHash: envHash,
        },
      });
    }
  }

  if (!admin) return null;

  const isValid = verifyPassword(passwordInput, admin.passwordHash);
  if (!isValid) return null;

  return {
    id: admin.id,
    phone: admin.phone,
  };
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getSessionCookieOptions(token: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function getClearSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}

export { signSessionToken, verifySessionToken, SESSION_COOKIE_NAME };
