import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth/getStaffSession";

export default async function StaffProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getStaffSession();

  if (!session) {
    redirect("/staff/login");
  }

  return (
    <div className="staff-shell">
      <div className="staff-header">
        <div>
          <div className="clinic-name" style={{ fontSize: 20 }}>
            ระบบจัดการนัดหมาย — เจ้าหน้าที่
          </div>
          <div className="clinic-sub">เข้าสู่ระบบในชื่อ {session.username}</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Link className="btn ghost" href="/staff">
            ตารางนัดหมาย
          </Link>
          <Link className="btn ghost" href="/staff/settings">
            วันหยุดคลินิก
          </Link>
          <form action="/api/auth/logout" method="post">
            <button className="btn ghost" type="submit">
              ออกจากระบบ
            </button>
          </form>
        </div>
      </div>
      {children}
    </div>
  );
}
