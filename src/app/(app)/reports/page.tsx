import type { Metadata } from "next";
import { RangeFilter } from "@/components/range-filter";
import { Report } from "@/components/report";
import { requireUser } from "@/lib/auth";
import { getJobs } from "@/lib/data";
import { parseJob, parseRange } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Báo cáo" };

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const { id } = await requireUser();
  const params = await searchParams;
  const range = parseRange(params);
  const jobId = parseJob(params);
  return (
    <>
      <h1>Báo cáo</h1>
      <RangeFilter path="/reports" range={range} jobs={await getJobs(id)} jobId={jobId} />
      <Report range={range} userId={id} jobId={jobId} />
    </>
  );
}
