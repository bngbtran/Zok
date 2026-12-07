import "server-only";
import { createClient } from "./supabase";
import { addDays, dayOf, startOfDay, startOfMonth, today } from "./format";
import { isAllTime, parseRange } from "./params";
import type { DayTotal, EntryWithJob, Job, JobTotal, Profile, Range, UserTotal } from "./types";

const PAGE_SIZE = 20;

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

/**
 * Khoảng ngày theo URL. "Từ trước đến nay" bắt đầu ở ngày của lượt chấm công đầu tiên,
 * tính riêng cho công việc nếu đang lọc theo công việc. userId null = tất cả mọi người.
 */
export async function getRange(params: Parameters<typeof parseRange>[0], userId: string | null, jobId: string | null) {
  if (!isAllTime(params)) return parseRange(params);
  const supabase = await createClient();
  let query = supabase.from("time_entries").select("check_in").order("check_in").limit(1);
  if (userId) query = query.eq("user_id", userId);
  if (jobId) query = query.eq("job_id", jobId);
  const [first] = unwrap<{ check_in: string }[]>(await query);
  const to = today();
  return { from: first ? dayOf(first.check_in) : to, to, all: true };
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
  const pageOf = (current: number) => {
    const offset = (current - 1) * PAGE_SIZE;
    return filtered("*, jobs(name)", false)
      .order("check_in", { ascending: false })
      .order("id")
      .range(offset, offset + PAGE_SIZE - 1);
  };
  // Đếm và lấy trang chạy song song. Chỉ khi số trang vượt quá giới hạn (URL cũ) mới lấy lại trang cuối.
  const [counted, requested] = await Promise.all([filtered("id", true), pageOf(Math.max(1, page))]);
  if (counted.error) throw new Error(counted.error.message);
  const pageCount = Math.max(1, Math.ceil((counted.count ?? 0) / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  const entries = unwrap<EntryWithJob[]>(current === page ? requested : await pageOf(current));
  return { entries, count: counted.count ?? 0, page: current, pageCount };
}

/** Số phút của từng công việc trong khoảng ngày, chỉ tính lượt đã xong. */
export async function getJobMinutes(userId: string, range: Range): Promise<Record<string, number>> {
  const totals = await getJobTotals(range, userId);
  return Object.fromEntries(totals.map((job) => [job.job_id, job.total_minutes]));
}

/** Số phút từ đầu tháng đến nay của từng công việc. */
export function getMonthMinutes(userId: string) {
  const to = today();
  return getJobMinutes(userId, { from: startOfMonth(to), to });
}

/** userId null = tất cả mọi người (chỉ admin xem được). */
export async function getJobTotals(range: Range, userId: string | null): Promise<JobTotal[]> {
  const supabase = await createClient();
  return unwrap(await supabase.rpc("report_by_job", { p_from: range.from, p_to: range.to, p_user: userId }));
}

export async function getDayTotals(range: Range, userId: string | null, jobId: string | null): Promise<DayTotal[]> {
  const supabase = await createClient();
  // Supabase trả tối đa 1000 dòng mỗi lần, nên khoảng dài được chia thành nhiều đoạn.
  const parts: Range[] = [];
  for (let from = range.from; from <= range.to; from = addDays(from, 900)) {
    const end = addDays(from, 899);
    parts.push({ from, to: end < range.to ? end : range.to });
  }
  const results = await Promise.all(
    parts.map(({ from, to }) => supabase.rpc("report_daily", { p_from: from, p_to: to, p_user: userId, p_job: jobId })),
  );
  return results.flatMap((result) => unwrap<DayTotal[]>(result));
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
