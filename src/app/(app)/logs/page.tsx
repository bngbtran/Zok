import type { Metadata } from "next";
import { LogList } from "@/components/log-list";
import { PageHeader } from "@/components/page-header";
import { RangeFilter } from "@/components/range-filter";
import { requireUser } from "@/lib/auth";
import { getJobs, getRange } from "@/lib/data";
import { jobColors } from "@/lib/job-colors";
import { parseJob, parsePage } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Log chấm công" };

export default async function LogsPage({ searchParams }: { searchParams: SearchParams }) {
  const { id } = await requireUser();
  const params = await searchParams;
  const jobId = parseJob(params);
  const [jobs, range] = await Promise.all([getJobs(id), getRange(params, id, jobId)]);
  return (
    <>
      <PageHeader title="Log chấm công" />
      <RangeFilter path="/logs" range={range} jobs={jobs} jobId={jobId} />
      <LogList
        path="/logs"
        userId={id}
        range={range}
        jobId={jobId}
        page={parsePage(params)}
        colors={jobColors(jobs)}
      />
    </>
  );
}
