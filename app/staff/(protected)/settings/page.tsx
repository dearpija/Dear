import { listHolidays, listWeeklyClosures } from "@/lib/clinic/closures";
import { ClosuresManager } from "@/components/staff/ClosuresManager";

export const dynamic = "force-dynamic";

export default async function StaffSettingsPage() {
  const [weeklyClosures, holidays] = await Promise.all([listWeeklyClosures(), listHolidays()]);

  return <ClosuresManager initialWeeklyClosures={weeklyClosures} initialHolidays={holidays} />;
}
