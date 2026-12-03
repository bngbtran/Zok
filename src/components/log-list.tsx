import Link from "next/link";
import { getEntries } from "@/lib/data";
import { LogTable } from "./log-table";

type Props = {
  path: string;
  userId: string;
  range: { from: string; to: string };
  jobId: string | null;
  page: number;
};

export async function LogList({ path, userId, range, jobId, page: requested }: Props) {
  const { entries, count, page, pageCount } = await getEntries(userId, range, jobId, requested);
  const href = (n: number) =>
    `${path}?${new URLSearchParams({ ...range, ...(jobId ? { job: jobId } : {}), page: String(n) })}`;
  return (
    <section className="card space-y-3">
      <h2>{count} lượt chấm công</h2>
      <LogTable entries={entries} />
      {pageCount > 1 && (
        <div className="flex items-center justify-between text-sm">
          {page > 1 ? <Link className="btn" href={href(page - 1)}>Trang trước</Link> : <span />}
          <span className="text-muted">
            Trang {page}/{pageCount}
          </span>
          {page < pageCount ? <Link className="btn" href={href(page + 1)}>Trang sau</Link> : <span />}
        </div>
      )}
    </section>
  );
}
