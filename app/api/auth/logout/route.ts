import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { getRequestMeta, writeAccessLog } from "@/lib/access-log";

export async function POST(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (token) {
    const session = await verifySessionToken(token);
    if (session) {
      const { ip, userAgent } = getRequestMeta(req);
      await writeAccessLog({
        staffUserId: session.staffUserId,
        eventType: "logout",
        ipAddress: ip,
        userAgent,
      });
    }
  }

  const res = NextResponse.redirect(new URL("/staff/login", req.url));
  res.cookies.delete(COOKIE_NAME);
  return res;
}
