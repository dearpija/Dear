import { notFound } from "next/navigation";
import { getAppointmentByToken } from "@/lib/appointments/manage";
import { ManageAppointment } from "@/components/manage/ManageAppointment";

export const dynamic = "force-dynamic";

export default async function ManageTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const appt = await getAppointmentByToken(token);
  if (!appt) notFound();

  return (
    <div className="wrap">
      <div className="clinic-head">
        <div>
          <div className="clinic-name">คลินิกกระดูกและข้อ นพ.พลัฏฐ์</div>
          <div className="clinic-sub">จัดการนัดหมายของท่าน</div>
        </div>
      </div>
      <div className="panel">
        <ManageAppointment token={token} initial={appt} />
      </div>
    </div>
  );
}
