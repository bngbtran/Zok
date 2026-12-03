const SLOTS = 8;
export const OTHER_COLOR = "var(--job-other)";

/** Mỗi công việc một màu theo thứ tự tạo; từ việc thứ 9 dùng màu xám chung. */
export function jobColors(jobs: { id: string; created_at: string }[]): Record<string, string> {
  const ordered = [...jobs].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  return Object.fromEntries(ordered.map((job, i) => [job.id, i < SLOTS ? `var(--job-${i + 1})` : OTHER_COLOR]));
}
