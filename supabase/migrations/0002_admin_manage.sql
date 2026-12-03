-- Admin quản lý người dùng và công việc của họ; admin không chấm công.
-- Chạy MỘT lần trong Supabase > SQL Editor, sau 0001_init.sql.

-- ---------------------------------------------------------------- Admin quản lý công việc của mọi người
grant insert (user_id) on public.jobs to authenticated;

drop policy "tạo công việc" on public.jobs;
drop policy "sửa công việc" on public.jobs;
drop policy "xoá công việc" on public.jobs;

create policy "tạo công việc" on public.jobs for insert to authenticated
  with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "sửa công việc" on public.jobs for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "xoá công việc" on public.jobs for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- ---------------------------------------------------------------- Admin không chấm công
create or replace function public.check_in(p_job_id uuid) returns public.time_entries
language plpgsql security definer set search_path = '' as $$
declare result public.time_entries;
begin
  if public.is_admin() then
    raise exception 'admins do not track time' using errcode = 'ZK003';
  end if;
  if not exists (
    select 1 from public.jobs where id = p_job_id and user_id = auth.uid() and archived_at is null
  ) then
    raise exception 'job not found' using errcode = 'ZK001';
  end if;
  insert into public.time_entries (user_id, job_id, check_in)
  values (auth.uid(), p_job_id, date_trunc('second', now()))
  returning * into result;
  return result;
end $$;

-- ---------------------------------------------------------------- Admin sửa tên và vai trò
-- (Tạo, xoá, đổi email/mật khẩu đi qua Auth Admin API ở server.)
create function public.admin_update_user(p_user uuid, p_full_name text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
  -- Không tự hạ quyền, nhờ vậy hệ thống luôn còn ít nhất một admin.
  if p_user = auth.uid() and p_role <> 'admin' then
    raise exception 'cannot demote yourself' using errcode = 'ZK004';
  end if;
  -- Admin không có nút chấm công ra nên phải kết thúc lượt đang mở trước.
  if p_role = 'admin' and exists (
    select 1 from public.time_entries where user_id = p_user and check_out is null
  ) then
    raise exception 'user has an open entry' using errcode = 'ZK005';
  end if;
  update public.profiles set full_name = p_full_name, role = p_role where id = p_user;
  if not found then
    raise exception 'user not found' using errcode = 'ZK006';
  end if;
end $$;

-- Giữ profiles.email khớp với email đăng nhập.
create function public.handle_user_email_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end $$;

create trigger on_auth_user_email_changed after update of email on auth.users
for each row when (old.email is distinct from new.email)
execute function public.handle_user_email_change();

revoke execute on function public.admin_update_user(uuid, text, text), public.handle_user_email_change()
  from public, anon, authenticated;
grant execute on function public.admin_update_user(uuid, text, text) to authenticated;
