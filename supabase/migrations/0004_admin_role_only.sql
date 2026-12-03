-- Admin chỉ đổi được vai trò; họ tên và email của người khác là chỉ đọc.
-- Chạy MỘT lần trong Supabase > SQL Editor, sau 0003_admin_no_create_job.sql.
drop function public.admin_update_user(uuid, text, text);

create function public.admin_set_role(p_user uuid, p_role text) returns void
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
  update public.profiles set role = p_role where id = p_user;
  if not found then
    raise exception 'user not found' using errcode = 'ZK006';
  end if;
end $$;

revoke execute on function public.admin_set_role(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
