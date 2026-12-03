import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { RangeFilter } from "@/components/range-filter";
import { Report } from "@/components/report";
import { requireUser } from "@/lib/auth";
import { getJobs } from "@/lib/data";
import { jobColors } from "@/lib/job-colors";
import { parseJob, parseRange } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Báo cáo" };

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const { id } = await requireUser();
  const params = await searchParams;
  const range = parseRange(params);
  const jobId = parseJob(params);
  const jobs = await getJobs(id);
  return (
    <>
      <PageHeader title="Báo cáo" />
      <RangeFilter path="/reports" range={range} jobs={jobs} jobId={jobId} />
      <Report range={range} userId={id} jobId={jobId} colors={jobColors(jobs)} />
    </>
  );
}
