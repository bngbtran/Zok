import Link from "next/link";
import { DayTimeline } from "@/components/day-timeline";
import { JobBreakdown } from "@/components/job-breakdown";
import { LogEntries } from "@/components/log-entries";
import { PageHeader } from "@/components/page-header";
import { PunchClock } from "@/components/punch-clock";
import { WeekBars } from "@/components/week-bars";
import { requireUser } from "@/lib/auth";
import { getDayEntries, getDayTotals, getJobs, getJobTotals, getOpenEntry, getRecentEntries, sumMinutes } from "@/lib/data";
import { addDays, formatDayLong, formatMinutes, startOfDay, startOfMonth, startOfWeek, today } from "@/lib/format";
import { jobColors, OTHER_COLOR } from "@/lib/job-colors";

export default async function HomePage() {
  const { id } = await requireUser();
  const day = today();
  const monday = startOfWeek(day);
  const [open, jobs, recent, dayEntries, week, month] = await Promise.all([
    getOpenEntry(id),
    getJobs(id),
    getRecentEntries(id, 5),
    getDayEntries(id, day),
    getDayTotals({ from: monday, to: addDays(monday, 6) }, id, null),
    getJobTotals({ from: startOfMonth(day), to: day }, id),
  ]);
  const colors = jobColors(jobs);
  const active = jobs.filter((job) => !job.archived_at);
  const lastJob = active.find((job) => job.id === recent[0]?.job_id)?.id;
  const serverNow = new Date().getTime();
  const dayJobs = new Map(dayEntries.map((entry) => [entry.job_id, entry.jobs.name]));
  const todayMinutes = week.find((row) => row.day === day)?.total_minutes ?? 0;
  return (
    <>
      <PageHeader title={formatDayLong(day)} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="grid min-w-0 lg:col-span-2">
          <PunchClock open={open} jobs={active} colors={colors} defaultJob={lastJob} serverNow={serverNow} />
        </div>
        <section className="card flex flex-col gap-5">
          <div>
            <h2 className="text-sm font-semibold tracking-normal text-muted">Tuần này</h2>
            <p className="text-3xl font-bold tracking-tight">{formatMinutes(sumMinutes(week))}</p>
          </div>
          <WeekBars days={week} today={day} />
        </section>

        <section className="card space-y-5 lg:col-span-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2>Hôm nay đã làm {formatMinutes(todayMinutes)}</h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
              {[...dayJobs].map(([jobId, name]) => (
                <li key={jobId} className="flex min-w-0 items-center gap-2">
                  <span className="size-3 shrink-0 rounded-full" style={{ background: colors[jobId] ?? OTHER_COLOR }} />
                  <span className="min-w-0 break-words">{name}</span>
                </li>
              ))}
            </ul>
          </div>
          <DayTimeline
            dayStart={Date.parse(startOfDay(day))}
            serverNow={serverNow}
            entries={dayEntries.map((entry) => ({
              id: entry.id,
              name: entry.jobs.name,
              color: colors[entry.job_id] ?? OTHER_COLOR,
              check_in: entry.check_in,
              check_out: entry.check_out,
            }))}
          />
        </section>

        <section className="card space-y-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2>Gần đây</h2>
            <Link href="/logs" className="link text-sm">
              Xem tất cả
            </Link>
          </div>
          <LogEntries entries={recent} colors={colors} />
        </section>
        <section className="card space-y-5">
          <div>
            <h2 className="text-sm font-semibold tracking-normal text-muted">Tháng này</h2>
            <p className="text-3xl font-bold tracking-tight">{formatMinutes(sumMinutes(month))}</p>
          </div>
          <JobBreakdown jobs={month} colors={colors} />
        </section>
      </div>
    </>
  );
}
