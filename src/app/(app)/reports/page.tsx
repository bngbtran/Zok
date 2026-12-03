import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { RangeFilter } from "@/components/range-filter";
import { Report } from "@/components/report";
import { requireUser } from "@/lib/auth";
import { getJobs, getRange } from "@/lib/data";
import { jobColors } from "@/lib/job-colors";
import { parseJob } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Báo cáo" };

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const { id } = await requireUser();
  const params = await searchParams;
  const jobId = parseJob(params);
  const [jobs, range] = await Promise.all([getJobs(id), getRange(params, id, jobId)]);
  return (
    <>
      <PageHeader title="Báo cáo" />
      <RangeFilter path="/reports" range={range} jobs={jobs} jobId={jobId} />
      <Report range={range} userId={id} jobId={jobId} colors={jobColors(jobs)} />
    </>
  );
}
