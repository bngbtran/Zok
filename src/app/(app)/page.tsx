import Link from "next/link";
import { LogTable } from "@/components/log-table";
import { PunchClock } from "@/components/punch-clock";
import { Stat } from "@/components/stat";
import { requireUser } from "@/lib/auth";
import { getJobs, getJobTotals, getOpenEntry, getRecentEntries, sumMinutes } from "@/lib/data";
import { formatMinutes, startOfMonth, startOfWeek, today } from "@/lib/format";

export default async function HomePage() {
  const { id } = await requireUser();
  const to = today();
  const [open, jobs, recent, day, week, month] = await Promise.all([
    getOpenEntry(id),
    getJobs(id),
    getRecentEntries(id, 5),
    getJobTotals({ from: to, to }, id),
    getJobTotals({ from: startOfWeek(to), to }, id),
    getJobTotals({ from: startOfMonth(to), to }, id),
  ]);
  return (
    <>
      <h1>Chấm công</h1>
      <PunchClock open={open} jobs={jobs.filter((job) => !job.archived_at)} serverNow={new Date().getTime()} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Hôm nay" value={formatMinutes(sumMinutes(day))} />
        <Stat label="Tuần này" value={formatMinutes(sumMinutes(week))} />
        <Stat label="Tháng này" value={formatMinutes(sumMinutes(month))} />
      </div>
      <section className="card space-y-2">
        <div className="flex items-center justify-between">
          <h2>Gần đây</h2>
          <Link href="/logs" className="link text-sm">
            Xem tất cả
          </Link>
        </div>
        <LogTable entries={recent} />
      </section>
    </>
  );
}
