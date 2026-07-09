import { createServiceClient } from "@/lib/supabase/server";

const BOOKING_WINDOW_MINUTES = 10;
const BOOKING_MAX_PER_WINDOW = 5;

const LOGIN_WINDOW_MINUTES = 15;
const LOGIN_MAX_PER_USERNAME = 5;
const LOGIN_MAX_PER_IP = 10;

/** Returns false (and records nothing) if this IP has already made too many booking
 * attempts recently. Fails open (allows the request) if the IP is unknown, since that's
 * a proxy/environment quirk rather than a signal to block a real patient. */
export async function checkBookingRateLimit(ip: string | null): Promise<boolean> {
  if (!ip) return true;

  const supabase = createServiceClient();
  const since = new Date(Date.now() - BOOKING_WINDOW_MINUTES * 60 * 1000).toISOString();

  const { count } = await supabase
    .from("booking_rate_limit")
    .select("id", { count: "exact", head: true })
    .eq("ip_address", ip)
    .gte("occurred_at", since);

  if ((count ?? 0) >= BOOKING_MAX_PER_WINDOW) {
    return false;
  }

  await supabase.from("booking_rate_limit").insert({ ip_address: ip });
  return true;
}

/** Blocks further login attempts once a username or IP has racked up too many recent
 * failures, using the existing access_log rather than a separate table. Checked BEFORE
 * verifying the password, so a locked-out attacker can't keep guessing. */
export async function isLoginLockedOut(username: string, ip: string | null): Promise<boolean> {
  const supabase = createServiceClient();
  const since = new Date(Date.now() - LOGIN_WINDOW_MINUTES * 60 * 1000).toISOString();

  const { count: usernameFailures } = await supabase
    .from("access_log")
    .select("id", { count: "exact", head: true })
    .eq("event_type", "login_failed")
    .gte("occurred_at", since)
    .contains("detail", { username });

  if ((usernameFailures ?? 0) >= LOGIN_MAX_PER_USERNAME) return true;

  if (ip) {
    const { count: ipFailures } = await supabase
      .from("access_log")
      .select("id", { count: "exact", head: true })
      .eq("event_type", "login_failed")
      .eq("ip_address", ip)
      .gte("occurred_at", since);

    if ((ipFailures ?? 0) >= LOGIN_MAX_PER_IP) return true;
  }

  return false;
}
