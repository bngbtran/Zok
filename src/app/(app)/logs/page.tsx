import type { Metadata } from "next";
import { LogList } from "@/components/log-list";
import { RangeFilter } from "@/components/range-filter";
import { requireUser } from "@/lib/auth";
import { getJobs } from "@/lib/data";
import { parseJob, parsePage, parseRange } from "@/lib/params";
import type { SearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Log chấm công" };

export default async function LogsPage({ searchParams }: { searchParams: SearchParams }) {
  const { id } = await requireUser();
  const params = await searchParams;
  const range = parseRange(params);
  const jobId = parseJob(params);
  return (
    <>
      <h1>Log chấm công</h1>
      <RangeFilter path="/logs" range={range} jobs={await getJobs(id)} jobId={jobId} />
      <LogList path="/logs" userId={id} range={range} jobId={jobId} page={parsePage(params)} />
    </>
  );
}
