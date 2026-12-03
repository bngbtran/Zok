import { formatMinutes } from "@/lib/format";
import { OTHER_COLOR } from "@/lib/job-colors";
import type { JobTotal } from "@/lib/types";

/** Thời gian chia theo công việc: một thanh chung, dưới là từng việc kèm số. */
export function JobBreakdown({ jobs, colors }: { jobs: JobTotal[]; colors: Record<string, string> }) {
  const total = jobs.reduce((sum, job) => sum + job.total_minutes, 0);
  return (
    <div className="space-y-5">
      {total > 0 && (
        <div aria-hidden className="flex h-5 gap-0.5 overflow-hidden rounded-lg">
          {jobs.map(
            (job) =>
              job.total_minutes > 0 && (
                <span
                  key={job.job_id}
                  className="min-w-1"
                  style={{ flex: `${job.total_minutes} 1 0`, background: colors[job.job_id] ?? OTHER_COLOR }}
                />
              ),
          )}
        </div>
      )}
      <ul className="space-y-4 text-sm">
        {jobs.map((job) => (
          <li key={job.job_id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3">
            <span className="mt-1 size-3 rounded-full" style={{ background: colors[job.job_id] ?? OTHER_COLOR }} />
            <span className="font-bold break-words">{job.job_name}</span>
            <span className="font-bold whitespace-nowrap">{formatMinutes(job.total_minutes)}</span>
            <span className="col-start-2 text-muted">{job.entry_count} lượt</span>
            {total > 0 && (
              <span className="text-right text-muted">{Math.round((job.total_minutes / total) * 100)}%</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
