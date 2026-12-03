-- Admin không thêm công việc cho người dùng (vẫn sửa, lưu trữ, xoá được).
-- Chạy MỘT lần trong Supabase > SQL Editor, sau 0002_admin_manage.sql.
revoke insert (user_id) on public.jobs from authenticated;
drop policy "tạo công việc" on public.jobs;
create policy "tạo công việc" on public.jobs for insert to authenticated
  with check (user_id = (select auth.uid()));
