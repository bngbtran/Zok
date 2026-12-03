import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

/** Vercel Cron gọi mỗi ngày để Supabase free không bị tạm dừng sau 7 ngày không hoạt động. */
export async function GET() {
  const { url, key } = supabaseEnv();
  const { error } = await createClient(url, key, { auth: { persistSession: false } }).rpc("ping");
  return Response.json({ ok: !error }, { status: error ? 503 : 200 });
}
