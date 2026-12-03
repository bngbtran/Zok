import "server-only";
import { createClient } from "./supabase";
import { addDays, startOfDay, startOfMonth, today } from "./format";
import type { DayTotal, EntryWithJob, Job, JobTotal, Profile, UserTotal } from "./types";

export const PAGE_SIZE = 20;
type Range = { from: string; to: string };

function unwrap<T>({ data, error }: { data: unknown; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}

// Admin được RLS cho xem dữ liệu của mọi người, nên trang cá nhân luôn phải lọc theo userId.

export async function getJobs(userId: string): Promise<Job[]> {
  const supabase = await createClient();
  return unwrap(await supabase.from("jobs").select("*").eq("user_id", userId).order("created_at", { ascending: false }));
}

export async function getOpenEntry(userId: string): Promise<EntryWithJob | null> {
  const supabase = await createClient();
  return unwrap(
    await supabase.from("time_entries").select("*, jobs(name)").eq("user_id", userId).is("check_out", null).maybeSingle(),
  );
}

export async function getRecentEntries(userId: string, limit: number): Promise<EntryWithJob[]> {
  const supabase = await createClient();
  return unwrap(
    await supabase
      .from("time_entries")
      .select("*, jobs(name)")
      .eq("user_id", userId)
      .order("check_in", { ascending: false })
      .limit(limit),
  );
}

/** Các lượt có phần nào nằm trong ngày đó, kể cả lượt bắt đầu từ hôm trước hoặc chưa kết thúc. */
export async function getDayEntries(userId: string, day: string): Promise<EntryWithJob[]> {
  const supabase = await createClient();
  const start = new Date(startOfDay(day)).toISOString();
  return unwrap(
    await supabase
      .from("time_entries")
      .select("*, jobs(name)")
      .eq("user_id", userId)
      .lt("check_in", startOfDay(addDays(day, 1)))
      .or(`check_out.is.null,check_out.gt."${start}"`)
      .order("check_in"),
  );
}

export async function getEntries(userId: string, range: Range, jobId: string | null, page: number) {
  const supabase = await createClient();
  const filtered = (columns: string, head: boolean) => {
    let query = supabase
      .from("time_entries")
      .select(columns, { count: "exact", head })
      .eq("user_id", userId)
      .gte("check_in", startOfDay(range.from))
      .lt("check_in", startOfDay(addDays(range.to, 1)));
    if (jobId) query = query.eq("job_id", jobId);
    return query;
  };
  // Đếm trước để số trang vượt quá giới hạn (URL cũ) không gây lỗi.
  const counted = await filtered("id", true);
  if (counted.error) throw new Error(counted.error.message);
  const pageCount = Math.max(1, Math.ceil((counted.count ?? 0) / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const offset = (current - 1) * PAGE_SIZE;
  const entries = unwrap<EntryWithJob[]>(
    await filtered("*, jobs(name)", false)
      .order("check_in", { ascending: false })
      .order("id")
      .range(offset, offset + PAGE_SIZE - 1),
  );
  return { entries, count: counted.count ?? 0, page: current, pageCount };
}

/** Số phút từ đầu tháng đến nay của từng công việc. */
export async function getMonthMinutes(userId: string): Promise<Record<string, number>> {
  const to = today();
  const totals = await getJobTotals({ from: startOfMonth(to), to }, userId);
  return Object.fromEntries(totals.map((job) => [job.job_id, job.total_minutes]));
}

/** userId null = tất cả mọi người (chỉ admin xem được). */
export async function getJobTotals(range: Range, userId: string | null): Promise<JobTotal[]> {
  const supabase = await createClient();
  return unwrap(await supabase.rpc("report_by_job", { p_from: range.from, p_to: range.to, p_user: userId }));
}

export async function getDayTotals(range: Range, userId: string | null, jobId: string | null): Promise<DayTotal[]> {
  const supabase = await createClient();
  return unwrap(
    await supabase.rpc("report_daily", { p_from: range.from, p_to: range.to, p_user: userId, p_job: jobId }),
  );
}

export async function getUserTotals(range: Range): Promise<UserTotal[]> {
  const supabase = await createClient();
  return unwrap(await supabase.rpc("report_by_user", { p_from: range.from, p_to: range.to }));
}

export async function getProfiles(): Promise<Profile[]> {
  const supabase = await createClient();
  return unwrap(await supabase.from("profiles").select("*").order("created_at", { ascending: false }));
}

export async function getAllJobs(): Promise<(Job & { profiles: { full_name: string; email: string } })[]> {
  const supabase = await createClient();
  return unwrap(
    await supabase.from("jobs").select("*, profiles!jobs_user_id_fkey(full_name, email)").order("created_at", { ascending: false }),
  );
}

export const sumMinutes = (rows: { total_minutes: number }[]) => rows.reduce((sum, row) => sum + row.total_minutes, 0);
