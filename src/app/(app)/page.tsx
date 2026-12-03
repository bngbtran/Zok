import { PunchClock } from "@/components/punch-clock";
import { requireUser } from "@/lib/auth";
import { getJobs, getOpenEntry, getRecentEntries } from "@/lib/data";

export default async function HomePage() {
  const { id } = await requireUser();
  const [open, jobs, recent] = await Promise.all([getOpenEntry(id), getJobs(id), getRecentEntries(id, 1)]);
  const active = jobs.filter((job) => !job.archived_at);
  return (
    <>
      <h1 className="sr-only">Chấm công</h1>
      <PunchClock
        open={open}
        jobs={active}
        defaultJob={active.find((job) => job.id === recent[0]?.job_id)?.id}
        serverNow={new Date().getTime()}
      />
    </>
  );
}
