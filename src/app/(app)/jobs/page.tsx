import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { CreateJobForm, JobList } from "@/components/job-forms";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { getJobs, getMonthMinutes } from "@/lib/data";
import { jobColors } from "@/lib/job-colors";

export const metadata: Metadata = { title: "Công việc" };

export default async function JobsPage() {
  const { id } = await requireUser();
  const [jobs, minutes] = await Promise.all([getJobs(id), getMonthMinutes(id)]);
  return (
    <>
      <Link href="/" className="link inline-flex items-center gap-2 text-sm">
        <Icon name="back" className="size-4" />
        Chấm công
      </Link>
      <PageHeader title="Công việc">
        <CreateJobForm />
      </PageHeader>
      {jobs.length === 0 && (
        <p className="card font-medium text-muted">Chưa có công việc nào. Thêm một việc để bắt đầu chấm công.</p>
      )}
      <JobList jobs={jobs} colors={jobColors(jobs)} minutes={minutes} />
    </>
  );
}
