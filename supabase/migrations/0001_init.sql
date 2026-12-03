-- Zok: chấm công theo giờ.
-- Chạy toàn bộ file này MỘT lần trong Supabase > SQL Editor.

-- ---------------------------------------------------------------- Bảng
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '' check (char_length(full_name) <= 100),
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create index jobs_user_idx on public.jobs (user_id);

create table public.time_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  job_id uuid not null,
  check_in timestamptz not null,
  check_out timestamptz check (check_out >= check_in),
  -- Số giây lẻ > 30 thì làm tròn lên 1 phút, <= 30 thì bỏ. Null khi chưa chấm công ra.
  total_minutes integer generated always as (
    ceil((extract(epoch from (check_out - check_in)) - 30) / 60)::integer
  ) stored,
  -- Công việc phải thuộc về chính người chấm công. Không cascade: công việc đã có log thì không xoá được.
  foreign key (job_id, user_id) references public.jobs (id, user_id)
);
create index time_entries_user_idx on public.time_entries (user_id, check_in desc);
create index time_entries_job_idx on public.time_entries (job_id, user_id);
-- Mỗi người chỉ có tối đa 1 lượt đang mở.
create unique index time_entries_one_open on public.time_entries (user_id) where check_out is null;

-- ---------------------------------------------------------------- Tự tạo profile khi đăng ký
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 100));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- Phân quyền
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.time_entries enable row level security;

revoke all on public.profiles, public.jobs, public.time_entries from anon, authenticated;
grant select on public.profiles, public.jobs, public.time_entries to authenticated;
grant update (full_name) on public.profiles to authenticated; -- không tự đổi role được
grant insert (name, description), update (name, description, archived_at), delete on public.jobs to authenticated;
-- time_entries: không cấp quyền ghi, chỉ ghi được qua check_in() / check_out().

create policy "xem profile" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "sửa profile của mình" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "xem công việc" on public.jobs for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "tạo công việc" on public.jobs for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "sửa công việc" on public.jobs for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "xoá công việc" on public.jobs for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "xem log" on public.time_entries for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- ---------------------------------------------------------------- Chấm công (dùng giờ của DB, client không gửi giờ lên)
create function public.check_in(p_job_id uuid) returns public.time_entries
language plpgsql security definer set search_path = '' as $$
declare result public.time_entries;
begin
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

create function public.check_out() returns public.time_entries
language plpgsql security definer set search_path = '' as $$
declare result public.time_entries;
begin
  update public.time_entries set check_out = date_trunc('second', now())
  where user_id = auth.uid() and check_out is null
  returning * into result;
  if not found then
    raise exception 'no open entry' using errcode = 'ZK002';
  end if;
  return result;
end $$;

-- ---------------------------------------------------------------- Báo cáo
-- Chạy với quyền người gọi nên RLS vẫn áp dụng. p_user null = mọi user mà người gọi được xem.
-- Ngày tính theo giờ Việt Nam; ca qua đêm tính vào ngày chấm công vào.
create function public.report_by_job(p_from date, p_to date, p_user uuid default null)
returns table (job_id uuid, job_name text, total_minutes bigint, entry_count bigint)
language sql stable set search_path = '' as $$
  select j.id, j.name, sum(e.total_minutes), count(*)
  from public.time_entries e join public.jobs j on j.id = e.job_id
  where e.check_out is not null
    and (p_user is null or e.user_id = p_user)
    and e.check_in >= p_from::timestamp at time zone 'Asia/Ho_Chi_Minh'
    and e.check_in < (p_to + 1)::timestamp at time zone 'Asia/Ho_Chi_Minh'
  group by j.id, j.name
  order by 3 desc, 2
$$;

create function public.report_daily(p_from date, p_to date, p_user uuid default null, p_job uuid default null)
returns table (day date, total_minutes bigint)
language sql stable set search_path = '' as $$
  select d::date, coalesce(sum(e.total_minutes), 0)
  from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') d
  left join public.time_entries e
    on e.check_out is not null
    and (p_user is null or e.user_id = p_user)
    and (p_job is null or e.job_id = p_job)
    and e.check_in >= d at time zone 'Asia/Ho_Chi_Minh'
    and e.check_in < (d + interval '1 day') at time zone 'Asia/Ho_Chi_Minh'
  group by d order by d
$$;

create function public.report_by_user(p_from date, p_to date)
returns table (user_id uuid, full_name text, email text, role text, total_minutes bigint, entry_count bigint, working_on text)
language sql stable set search_path = '' as $$
  select p.id, p.full_name, p.email, p.role,
    coalesce(sum(e.total_minutes), 0), count(e.id),
    (select j.name from public.time_entries o join public.jobs j on j.id = o.job_id
     where o.user_id = p.id and o.check_out is null)
  from public.profiles p
  left join public.time_entries e
    on e.user_id = p.id and e.check_out is not null
    and e.check_in >= p_from::timestamp at time zone 'Asia/Ho_Chi_Minh'
    and e.check_in < (p_to + 1)::timestamp at time zone 'Asia/Ho_Chi_Minh'
  group by p.id
  order by 5 desc, 3
$$;

-- Cho cron gọi hằng ngày để project Supabase free không bị tạm dừng.
create function public.ping() returns integer language sql stable set search_path = '' as 'select 1';

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.is_admin(), public.check_in(uuid), public.check_out(),
  public.report_by_job(date, date, uuid), public.report_daily(date, date, uuid, uuid),
  public.report_by_user(date, date)
to authenticated;
grant execute on function public.ping() to anon, authenticated;
