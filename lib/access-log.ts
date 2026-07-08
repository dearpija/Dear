import { headers } from "next/headers";
import { createServiceClient } from "@/lib/supabase/server";

export type AccessEventType =
  | "login"
  | "login_failed"
  | "view_dashboard"
  | "export_csv"
  | "sheets_sync"
  | "logout"
  | "cancel_appointment"
  | "reschedule_appointment";

export async function writeAccessLog(params: {
  staffUserId?: string | null;
  eventType: AccessEventType;
  ipAddress?: string | null;
  userAgent?: string | null;
  detail?: Record<string, unknown>;
}) {
  const supabase = createServiceClient();
  await supabase.from("access_log").insert({
    staff_user_id: params.staffUserId ?? null,
    event_type: params.eventType,
    ip_address: params.ipAddress ?? null,
    user_agent: params.userAgent ?? null,
    detail: params.detail ?? null,
  });
}

export function getRequestMeta(req: Request): { ip: string | null; userAgent: string | null } {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const userAgent = req.headers.get("user-agent");
  return { ip, userAgent };
}

/** Same as getRequestMeta but for use inside Server Components, which don't have a Request object. */
export async function getServerRequestMeta(): Promise<{ ip: string | null; userAgent: string | null }> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const userAgent = h.get("user-agent");
  return { ip, userAgent };
}
