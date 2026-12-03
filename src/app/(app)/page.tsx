import { PunchClock } from "@/components/punch-clock";
import { RangeFilter } from "@/components/range-filter";
import { requireUser } from "@/lib/auth";
import { getJobMinutes, getJobs, getOpenEntry, getRange, getRecentEntries } from "@/lib/data";
import { today } from "@/lib/format";
import { isAllTime, parseJob, parseRange } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { id } = await requireUser();
  const params = await searchParams;
  const [open, jobs, recent, minutes] = await Promise.all([
    getOpenEntry(id),
    getJobs(id),
    getRecentEntries(id, 1),
    // Lấy tổng của mọi công việc, để đổi công việc là thấy số ngay.
    getJobMinutes(id, isAllTime(params) ? { from: "2000-01-01", to: today() } : parseRange(params)),
  ]);
  const active = jobs.filter((job) => !job.archived_at);
  const pickedJob = parseJob(params) ?? recent[0]?.job_id;
  const jobId = open?.job_id ?? (active.find((job) => job.id === pickedJob) ?? active[0])?.id ?? null;
  const range = await getRange(params, id, jobId);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">Chấm công</h1>
      {/* Điện thoại (cả khi xoay ngang): nút chấm công nằm trên để khỏi phải cuộn. */}
      <div className="max-lg:order-last">
        <RangeFilter path="/" range={range} jobId={jobId} />
      </div>
      <PunchClock
        open={open}
        jobs={active}
        defaultJob={jobId}
        range={range}
        minutes={minutes}
        serverNow={new Date().getTime()}
      />
    </div>
  );
}
