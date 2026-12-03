import { PunchClock } from "@/components/punch-clock";
import { RangeFilter } from "@/components/range-filter";
import { requireUser } from "@/lib/auth";
import { getJobMinutes, getJobs, getOpenEntry, getRecentEntries } from "@/lib/data";
import { parseRange } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { id } = await requireUser();
  const range = parseRange(await searchParams);
  const [open, jobs, recent, minutes] = await Promise.all([
    getOpenEntry(id),
    getJobs(id),
    getRecentEntries(id, 1),
    getJobMinutes(id, range),
  ]);
  const active = jobs.filter((job) => !job.archived_at);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">Chấm công</h1>
      {/* Điện thoại (cả khi xoay ngang): nút chấm công nằm trên để khỏi phải cuộn. */}
      <div className="max-lg:order-last">
        <RangeFilter path="/" range={range} />
      </div>
      <PunchClock
        open={open}
        jobs={active}
        defaultJob={active.find((job) => job.id === recent[0]?.job_id)?.id}
        range={range}
        minutes={minutes}
        serverNow={new Date().getTime()}
      />
    </div>
  );
}
