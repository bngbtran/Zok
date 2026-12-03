import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseEnv, supabaseSecretKey } from "./env";

/** Auth Admin API: tạo, xoá người dùng và đổi email của chính mình. Null nếu chưa cấu hình secret key. */
export function createAuthAdmin() {
  const secret = supabaseSecretKey();
  if (!secret) return null;
  return createSupabaseClient(supabaseEnv().url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth.admin;
}

export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server component không ghi được cookie; proxy.ts đã lo việc làm mới phiên.
        }
      },
    },
  });
}
