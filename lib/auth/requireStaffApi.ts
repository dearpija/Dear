import type { NextRequest } from "next/server";
import { COOKIE_NAME, verifySessionToken, type SessionPayload } from "./session";

/** Route Handlers must re-verify the session themselves — middleware only protects
 * page navigation under /staff/**, not API routes called directly. */
export async function requireStaffSession(req: NextRequest): Promise<SessionPayload | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  return token ? verifySessionToken(token) : null;
}
