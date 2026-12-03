import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { JobList } from "@/components/job-forms";
import { LogList } from "@/components/log-list";
import { RangeFilter } from "@/components/range-filter";
import { Report } from "@/components/report";
import { DeleteUserForm, UserRoleForm } from "@/components/user-forms";
import { requireAdmin } from "@/lib/auth";
import { getJobs, getMonthMinutes } from "@/lib/data";
import { jobColors } from "@/lib/job-colors";
import { isUuid, parseJob, parsePage, parseRange } from "@/lib/params";
import { createClient } from "@/lib/supabase";
import type { Profile, SearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Chi tiết người dùng" };

type Props = { params: Promise<{ id: string }>; searchParams: SearchParams };

export default async function AdminUserPage({ params, searchParams }: Props) {
  const me = await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const { data: user, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle<Profile>();
  if (error) throw new Error(error.message);
  if (!user) notFound();

  const query = await searchParams;
  const range = parseRange(query);
  const jobId = parseJob(query);
  const path = `/admin/users/${id}`;
  const [jobs, minutes] = await Promise.all([getJobs(id), getMonthMinutes(id)]);
  const colors = jobColors(jobs);
  return (
    <>
      <Link href="/admin/users" className="link inline-flex items-center gap-2 text-sm">
        <Icon name="back" className="size-4" />
        Người dùng
      </Link>
      <header className="flex items-center gap-4">
        <Avatar name={user.full_name || user.email} className="size-14 text-2xl" />
        <div className="min-w-0">
          <h1 className="break-words">{user.full_name || user.email}</h1>
          <p className="break-words text-muted">{user.email}</p>
        </div>
      </header>
      <UserRoleForm user={user} isSelf={user.id === me.id} />
      {user.role === "admin" ? (
        <p className="text-sm text-muted">Quản trị viên không chấm công.</p>
      ) : (
        <>
          <h2 className="pt-4 text-xl">Công việc</h2>
          {jobs.length === 0 && <p className="text-sm text-muted">Người này chưa có công việc nào.</p>}
          <JobList jobs={jobs} colors={colors} minutes={minutes} />
          <h2 className="pt-4 text-xl">Báo cáo và log</h2>
          <RangeFilter path={path} range={range} jobs={jobs} jobId={jobId} />
          <Report range={range} userId={id} jobId={jobId} colors={colors} />
          <LogList path={path} userId={id} range={range} jobId={jobId} page={parsePage(query)} colors={colors} />
        </>
      )}
      {user.id !== me.id && <DeleteUserForm id={user.id} label={user.full_name || user.email} />}
    </>
  );
}
