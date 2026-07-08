import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/requireStaffApi";
import { getRequestMeta, writeAccessLog } from "@/lib/access-log";
import { resyncPendingAppointments } from "@/lib/sheets/client";

export async function POST(req: NextRequest) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const result = await resyncPendingAppointments();

  const { ip, userAgent } = getRequestMeta(req);
  await writeAccessLog({
    staffUserId: session.staffUserId,
    eventType: "sheets_sync",
    ipAddress: ip,
    userAgent,
    detail: result,
  });

  return NextResponse.json(result);
}
