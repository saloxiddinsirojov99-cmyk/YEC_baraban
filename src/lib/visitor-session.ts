import crypto from "node:crypto";
import { cookies } from "next/headers";
import { signSessionToken, verifySessionToken } from "@/lib/session-token";

export const VISITOR_COOKIE_NAME = "yec_visitor_sid";
export const VISITOR_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export async function getVisitorSessionId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token);
  return payload?.sub ?? null;
}

export async function resolveVisitorSession() {
  const existingId = await getVisitorSessionId();
  if (existingId) {
    return {
      sessionId: existingId,
      cookieOptions: null,
    };
  }

  const newSessionId = crypto.randomUUID();
  const token = await signSessionToken({
    sub: newSessionId,
    phone: "visitor",
  });

  return {
    sessionId: newSessionId,
    cookieOptions: {
      name: VISITOR_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: VISITOR_TTL_SECONDS,
    },
  };
}
