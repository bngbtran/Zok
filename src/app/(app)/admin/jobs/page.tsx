import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { requireAdmin } from "@/lib/auth";
import { getAllJobs } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Tất cả công việc" };

export default async function AdminJobsPage() {
  await requireAdmin();
  const jobs = await getAllJobs();
  return (
    <>
      <PageHeader title="Tất cả công việc" />
      <section className="card overflow-x-auto">
        {jobs.length === 0 ? (
          <p className="text-sm text-muted">Chưa có công việc nào.</p>
        ) : (
          <table className="table table-stack">
            <thead>
              <tr>
                <th>Công việc</th>
                <th>Người dùng</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="min-w-40 break-words">
                    <p className="font-bold">{job.name}</p>
                    {job.description && <p className="whitespace-pre-line text-muted">{job.description}</p>}
                  </td>
                  <td data-label="Người dùng">
                    <Link href={`/admin/users/${job.user_id}`} className="link">
                      {job.profiles.full_name || job.profiles.email}
                    </Link>
                  </td>
                  <td data-label="Trạng thái">
                    <span className={`badge ${job.archived_at ? "" : "badge-on"}`}>
                      {job.archived_at ? "Đã lưu trữ" : "Hoạt động"}
                    </span>
                  </td>
                  <td data-label="Ngày tạo" className="whitespace-nowrap tabular-nums">{formatDate(job.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
