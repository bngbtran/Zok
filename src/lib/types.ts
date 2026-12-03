export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: "user" | "admin";
  created_at: string;
};

export type Job = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  archived_at: string | null;
  created_at: string;
};

export type TimeEntry = {
  id: string;
  job_id: string;
  check_in: string;
  check_out: string | null;
  total_minutes: number | null;
};

export type EntryWithJob = TimeEntry & { jobs: { name: string } };
export type JobTotal = { job_id: string; job_name: string; total_minutes: number; entry_count: number };
export type DayTotal = { day: string; total_minutes: number };
export type UserTotal = {
  user_id: string;
  full_name: string;
  email: string;
  role: Profile["role"];
  total_minutes: number;
  entry_count: number;
  working_on: string | null;
};

/** all: từ lượt chấm công đầu tiên đến hôm nay. */
export type Range = { from: string; to: string; all?: boolean };

export type FormState = { error?: string; ok?: string; email?: string; fullName?: string };
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
