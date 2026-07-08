import { NextRequest, NextResponse } from "next/server";
import { resyncPendingAppointments } from "@/lib/sheets/client";

/**
 * Safety-net resync, triggered by Vercel Cron (see vercel.json). Catches any appointment
 * whose best-effort sync at booking time never completed (e.g. serverless function cut off
 * before it could report success).
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const result = await resyncPendingAppointments();
  return NextResponse.json(result);
}
