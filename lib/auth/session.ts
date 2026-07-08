import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "staff_session";
export const SESSION_DURATION_SECONDS = 12 * 60 * 60; // 12 hours

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is not set");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  staffUserId: string;
  username: string;
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.staffUserId !== "string" || typeof payload.username !== "string") {
      return null;
    }
    return { staffUserId: payload.staffUserId, username: payload.username };
  } catch {
    return null;
  }
}
