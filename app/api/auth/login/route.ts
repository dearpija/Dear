import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { verifyPasswordTimingSafe } from "@/lib/auth/password";
import { COOKIE_NAME, SESSION_DURATION_SECONDS, createSessionToken } from "@/lib/auth/session";
import { getRequestMeta, writeAccessLog } from "@/lib/access-log";
import { isLoginLockedOut } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { username, password } = body as { username?: string; password?: string };
  const { ip, userAgent } = getRequestMeta(req);

  if (!username || !password) {
    return NextResponse.json({ error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" }, { status: 400 });
  }

  if (await isLoginLockedOut(username, ip)) {
    return NextResponse.json(
      { error: "พยายามเข้าสู่ระบบผิดหลายครั้งเกินไป กรุณาลองใหม่ภายหลัง" },
      { status: 429 },
    );
  }

  const supabase = createServiceClient();
  const { data: user } = await supabase
    .from("staff_users")
    .select("id, username, password_hash, is_active")
    .eq("username", username)
    .maybeSingle();

  const passwordOk = await verifyPasswordTimingSafe(password, user?.password_hash);
  const valid = !!user?.is_active && passwordOk;

  if (!valid) {
    await writeAccessLog({
      staffUserId: user?.id ?? null,
      eventType: "login_failed",
      ipAddress: ip,
      userAgent,
      detail: { username },
    });
    return NextResponse.json({ error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" }, { status: 401 });
  }

  const token = await createSessionToken({ staffUserId: user.id, username: user.username });
  await writeAccessLog({ staffUserId: user.id, eventType: "login", ipAddress: ip, userAgent });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
  return res;
}
