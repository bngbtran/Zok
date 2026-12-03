import { getDayTotals, getJobTotals, sumMinutes } from "@/lib/data";
import { formatMinutes } from "@/lib/format";
import { DailyChart } from "./daily-chart";
import { Stat } from "./stat";

type Props = { range: { from: string; to: string }; userId: string; jobId: string | null };

export async function Report({ range, userId, jobId }: Props) {
  const [allJobs, days] = await Promise.all([getJobTotals(range, userId), getDayTotals(range, userId, jobId)]);
  const jobs = jobId ? allJobs.filter((job) => job.job_id === jobId) : allJobs;
  const total = sumMinutes(jobs);
  const entryCount = jobs.reduce((sum, job) => sum + job.entry_count, 0);
  const max = Math.max(1, ...jobs.map((job) => job.total_minutes));

  if (entryCount === 0) {
    return <p className="card text-sm text-muted">Không có lượt chấm công nào hoàn tất trong khoảng thời gian này.</p>;
  }
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Tổng thời gian" value={formatMinutes(total)} />
        <Stat label="Số lượt đã hoàn tất" value={entryCount} />
        <Stat label="Số ngày có làm" value={days.filter((day) => day.total_minutes > 0).length} />
      </div>
      <section className="card space-y-4">
        <h2>Thời gian theo công việc</h2>
        <ul className="space-y-4">
          {jobs.map((job) => (
            <li key={job.job_id} className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="min-w-0 font-medium break-words">{job.job_name}</span>
                <span className="whitespace-nowrap">{formatMinutes(job.total_minutes)}</span>
              </div>
              <div className="h-3">
                <div
                  className="h-full rounded-r bg-series"
                  style={{ width: `${(job.total_minutes / max) * 100}%` }}
                />
              </div>
              <p className="text-muted">
                {job.entry_count} lượt
                {total > 0 && !jobId && ` · ${Math.round((job.total_minutes / total) * 100)}% tổng thời gian`}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section className="card space-y-4">
        <h2>Thời gian theo ngày</h2>
        <DailyChart data={days} />
      </section>
    </>
  );
}
