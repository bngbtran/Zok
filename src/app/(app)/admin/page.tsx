import type { Metadata } from "next";
import Link from "next/link";
import { DailyChart } from "@/components/daily-chart";
import { RangeFilter } from "@/components/range-filter";
import { Stat } from "@/components/stat";
import { requireAdmin } from "@/lib/auth";
import { getDayTotals, getUserTotals, sumMinutes } from "@/lib/data";
import { formatMinutes } from "@/lib/format";
import { parseRange } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Tổng quan" };

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const range = parseRange(await searchParams);
  const [users, days] = await Promise.all([getUserTotals(range), getDayTotals(range, null, null)]);
  return (
    <>
      <h1>Tổng quan</h1>
      <RangeFilter path="/admin" range={range} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Người dùng" value={users.filter((user) => user.role === "user").length} />
        <Stat label="Đang làm việc" value={users.filter((user) => user.working_on !== null).length} />
        <Stat label="Tổng thời gian" value={formatMinutes(sumMinutes(users))} />
      </div>
      <section className="card space-y-4">
        <h2>Thời gian của mọi người theo ngày</h2>
        <DailyChart data={days} />
      </section>
      <section className="card space-y-2">
        <h2>Thời gian theo người dùng</h2>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Đang làm</th>
                <th className="num">Số lượt</th>
                <th className="num">Tổng thời gian</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.user_id}>
                  <td>
                    <Link href={`/admin/users/${user.user_id}?${new URLSearchParams(range)}`} className="link">
                      {user.full_name || "(chưa đặt tên)"}
                    </Link>
                    {user.role === "admin" && <span className="text-muted"> · Quản trị viên</span>}
                  </td>
                  <td>{user.email}</td>
                  <td>{user.working_on ?? "–"}</td>
                  <td className="num">{user.entry_count}</td>
                  <td className="num">{formatMinutes(user.total_minutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
