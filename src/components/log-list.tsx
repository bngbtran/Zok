import Link from "next/link";
import { getEntries } from "@/lib/data";
import { rangeQuery } from "@/lib/params";
import type { Range } from "@/lib/types";
import { LogEntries } from "./log-entries";

type Props = {
  path: string;
  userId: string;
  range: Range;
  jobId: string | null;
  page: number;
  colors: Record<string, string>;
};

export async function LogList({ path, userId, range, jobId, page: requested, colors }: Props) {
  const { entries, count, page, pageCount } = await getEntries(userId, range, jobId, requested);
  const href = (n: number) =>
    `${path}?${new URLSearchParams({ ...rangeQuery(range), ...(jobId ? { job: jobId } : {}), page: String(n) })}`;
  return (
    <section className="card space-y-5">
      <h2>{count} lượt chấm công</h2>
      <LogEntries entries={entries} colors={colors} />
      {pageCount > 1 && (
        <div className="flex items-center justify-between text-sm">
          {page > 1 ? <Link className="btn" href={href(page - 1)}>Trang trước</Link> : <span />}
          <span className="font-semibold text-muted">
            Trang {page}/{pageCount}
          </span>
          {page < pageCount ? <Link className="btn" href={href(page + 1)}>Trang sau</Link> : <span />}
        </div>
      )}
    </section>
  );
}
