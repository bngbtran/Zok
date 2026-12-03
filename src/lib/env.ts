/** Chỉ dùng ở server, sau khi đã kiểm tra người gọi (admin, hoặc chính chủ đã nhập đúng mật khẩu). Key này bỏ qua mọi phân quyền. */
export const supabaseSecretKey = () => process.env.SUPABASE_SECRET_KEY || null;

export function supabaseEnv() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Thiếu SUPABASE_URL hoặc SUPABASE_PUBLISHABLE_KEY. Xem .env.example.");
  }
  return { url, key };
}
