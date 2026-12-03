import type { Metadata } from "next";
import Link from "next/link";
import { chartUnit } from "@/lib/chart-data";
import { DailyChart } from "@/components/daily-chart";
import { PageHeader } from "@/components/page-header";
import { RangeFilter } from "@/components/range-filter";
import { Stats } from "@/components/stats";
import { requireAdmin } from "@/lib/auth";
import { getDayTotals, getRange, getUserTotals, sumMinutes } from "@/lib/data";
import { formatMinutes } from "@/lib/format";
import { rangeQuery } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Tổng quan" };

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const range = await getRange(await searchParams, null, null);
  const [users, days] = await Promise.all([getUserTotals(range), getDayTotals(range, null, null)]);
  return (
    <>
      <PageHeader title="Tổng quan" />
      <RangeFilter path="/admin" range={range} />
      <Stats
        items={[
          ["Tổng thời gian", formatMinutes(sumMinutes(users))],
          ["Đang làm việc", users.filter((user) => user.working_on !== null).length],
          ["Người dùng", users.filter((user) => user.role === "user").length],
        ]}
      />
      <section className="card space-y-5">
        <h2>Thời gian của mọi người theo {chartUnit(days)}</h2>
        <DailyChart data={days} />
      </section>
      <section className="card space-y-5">
        <h2>Thời gian theo người dùng</h2>
        <div className="overflow-x-auto">
          <table className="table table-stack">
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
                    <Link href={`/admin/users/${user.user_id}?${new URLSearchParams(rangeQuery(range))}`} className="link">
                      {user.full_name || "(chưa đặt tên)"}
                    </Link>
                    {user.role === "admin" && <span className="badge ml-2">Quản trị viên</span>}
                  </td>
                  <td data-label="Email">{user.email}</td>
                  <td data-label="Đang làm">{user.working_on === null ? "–" : <span className="badge badge-on">{user.working_on}</span>}</td>
                  <td data-label="Số lượt" className="num">{user.entry_count}</td>
                  <td data-label="Tổng thời gian" className="num font-bold">{formatMinutes(user.total_minutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
