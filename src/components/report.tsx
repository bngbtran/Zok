import { getDayTotals, getJobTotals, sumMinutes } from "@/lib/data";
import { chartUnit } from "@/lib/chart-data";
import { formatMinutes } from "@/lib/format";
import { DailyChart } from "./daily-chart";
import { JobBreakdown } from "./job-breakdown";
import { Stats } from "./stats";

type Props = {
  range: { from: string; to: string };
  userId: string;
  jobId: string | null;
  colors: Record<string, string>;
};

export async function Report({ range, userId, jobId, colors }: Props) {
  const [allJobs, days] = await Promise.all([getJobTotals(range, userId), getDayTotals(range, userId, jobId)]);
  const jobs = jobId ? allJobs.filter((job) => job.job_id === jobId) : allJobs;
  const entryCount = jobs.reduce((sum, job) => sum + job.entry_count, 0);

  if (entryCount === 0) {
    return (
      <p className="card text-sm font-medium text-muted">
        Không có lượt chấm công nào hoàn tất trong khoảng thời gian này.
      </p>
    );
  }
  return (
    <>
      <Stats
        items={[
          ["Tổng thời gian", formatMinutes(sumMinutes(jobs))],
          ["Số lượt đã hoàn tất", entryCount],
          ["Số ngày có làm", days.filter((day) => day.total_minutes > 0).length],
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card space-y-5 lg:col-span-2">
          <h2>Thời gian theo {chartUnit(days)}</h2>
          <DailyChart data={days} color={jobId ? colors[jobId] : undefined} />
        </section>
        <section className="card space-y-5">
          <h2>Thời gian theo công việc</h2>
          <JobBreakdown jobs={jobs} colors={colors} />
        </section>
      </div>
    </>
  );
}
