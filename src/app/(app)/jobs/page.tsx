import type { Metadata } from "next";
import { CreateJobForm, JobList } from "@/components/job-forms";
import { requireUser } from "@/lib/auth";
import { getJobs } from "@/lib/data";

export const metadata: Metadata = { title: "Công việc" };

export default async function JobsPage() {
  const { id } = await requireUser();
  return (
    <>
      <h1>Công việc</h1>
      <CreateJobForm />
      <JobList jobs={await getJobs(id)} />
    </>
  );
}
