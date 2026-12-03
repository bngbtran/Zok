// Kiểm tra migration trên Postgres thật (PGlite): làm tròn phút, chấm công, RLS, báo cáo.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const ADMIN = "00000000-0000-0000-0000-00000000000c";
const db = new PGlite();

/** Chạy SQL như một user đã đăng nhập. */
async function as(uid, sql, params = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [uid]);
    await tx.exec("set local role authenticated");
    return (await tx.query(sql, params)).rows;
  });
}
const code = (c) => (e) => e.code === c;

before(async () => {
  // Giả lập phần Supabase có sẵn, kể cả việc mặc định cấp toàn quyền cho anon/authenticated.
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on functions to anon, authenticated;
  `);
  for (const file of ["0001_init.sql", "0002_admin_manage.sql", "0003_admin_no_create_job.sql", "0004_admin_role_only.sql"])
    await db.exec(readFileSync(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8"));
  for (const [id, name] of [[A, "An"], [B, "Bình"], [ADMIN, "Sếp"]])
    await db.query("insert into auth.users values ($1, $2, $3)", [id, `${name}@x.vn`, { full_name: name, role: "admin" }]);
  await db.query("update profiles set role = 'admin' where id = $1", [ADMIN]);
});

test("đăng ký tự tạo profile, luôn là role user", async () => {
  const [p] = await as(A, "select * from profiles");
  assert.equal(p.full_name, "An");
  assert.equal(p.role, "user");
});

test("làm tròn: hơn 30 giây mới lên 1 phút", async () => {
  const [job] = await as(A, "insert into jobs (name) values ('Tròn') returning id");
  const cases = [[0, 0], [30, 0], [31, 1], [60, 1], [90, 1], [91, 2], [3600, 60], [3630, 60], [3631, 61], [90059, 1501]];
  for (const [secs, minutes] of cases) {
    const { rows } = await db.query(
      `insert into time_entries (user_id, job_id, check_in, check_out)
       values ($1, $2, '2020-01-01Z', '2020-01-01Z'::timestamptz + $3 * interval '1 second') returning total_minutes`,
      [A, job.id, secs]);
    assert.equal(rows[0].total_minutes, minutes, `${secs}s`);
  }
});

test("chấm công vào/ra, mỗi người chỉ một lượt mở", async () => {
  const [j1] = await as(A, "insert into jobs (name) values ('Việc 1') returning id");
  const [j2] = await as(A, "insert into jobs (name) values ('Việc 2') returning id");
  await assert.rejects(as(A, "select check_out()"), code("ZK002"));
  await as(A, "select check_in($1)", [j1.id]);
  await assert.rejects(as(A, "select check_in($1)", [j2.id]), code("23505"));
  const [out] = await as(A, "select * from check_out()");
  assert.equal(out.total_minutes, 0);
  await assert.rejects(as(A, "select check_out()"), code("ZK002"));
  await assert.rejects(as(B, "select check_in($1)", [j1.id]), code("ZK001"));
  await as(A, "update jobs set archived_at = now() where id = $1", [j2.id]);
  await assert.rejects(as(A, "select check_in($1)", [j2.id]), code("ZK001"));
  await assert.rejects(as(A, "delete from jobs where id = $1", [j1.id]), code("23503"));
  assert.equal((await as(A, "delete from jobs where id = $1 returning id", [j2.id])).length, 1);
});

test("user không xem/sửa được dữ liệu người khác, không tự lên admin, không sửa log", async () => {
  assert.equal((await as(B, "select * from jobs")).length, 0);
  assert.equal((await as(B, "select * from time_entries")).length, 0);
  assert.equal((await as(B, "select * from profiles")).length, 1);
  assert.equal((await as(B, "update jobs set name = 'hack' returning id")).length, 0);
  assert.equal((await as(B, "delete from jobs returning id")).length, 0);
  assert.equal((await as(B, "select * from report_by_job('2000-01-01', '2100-01-01', $1)", [A])).length, 0);
  const denied = code("42501");
  await assert.rejects(as(B, "update profiles set role = 'admin'"), denied);
  await assert.rejects(as(B, "insert into jobs (name, user_id) values ('x', $1)", [A]), denied);
  await assert.rejects(as(A, "update time_entries set check_in = now()"), denied);
  await assert.rejects(as(A, "delete from time_entries"), denied);
  await assert.rejects(db.transaction(async (tx) => {
    await tx.exec("set local role anon");
    await tx.query("select * from profiles");
  }), denied);
});

test("báo cáo theo ngày giờ Việt Nam; admin xem được tất cả", async () => {
  const [job] = await as(B, "insert into jobs (name) values ('Đêm') returning id");
  // 23:30 ngày 10 và 00:30 ngày 11 giờ VN
  await db.query(`insert into time_entries (user_id, job_id, check_in, check_out) values
    ($1, $2, '2021-05-10T23:30+07', '2021-05-11T00:10+07'),
    ($1, $2, '2021-05-11T00:30+07', '2021-05-11T01:00+07')`, [B, job.id]);
  const daily = await as(B, "select day::text, total_minutes::int m from report_daily('2021-05-09', '2021-05-11', $1)", [B]);
  assert.deepEqual(daily.map((r) => [r.day, r.m]), [["2021-05-09", 0], ["2021-05-10", 40], ["2021-05-11", 30]]);
  const [byJob] = await as(ADMIN, "select * from report_by_job('2021-05-10', '2021-05-10', $1)", [B]);
  assert.equal(Number(byJob.total_minutes), 40);
  const users = await as(ADMIN, "select * from report_by_user('2021-05-01', '2021-05-31')");
  assert.equal(users.length, 3);
  assert.equal(Number(users[0].total_minutes), 70);
  assert.equal((await as(A, "select * from report_by_user('2021-05-01', '2021-05-31')")).length, 1);
});

test("admin sửa, xoá công việc của user nhưng không thêm và không chấm công", async () => {
  await assert.rejects(as(ADMIN, "insert into jobs (name, user_id) values ('Giao', $1)", [B]), code("42501"));
  const [job] = await as(B, "insert into jobs (name) values ('Của B') returning id");
  assert.equal((await as(ADMIN, "update jobs set name = 'Giao 2' where id = $1 returning id", [job.id])).length, 1);
  await assert.rejects(as(ADMIN, "select check_in($1)", [job.id]), code("ZK003"));
  assert.equal((await as(ADMIN, "delete from jobs where id = $1 returning id", [job.id])).length, 1);
});

test("admin chỉ đổi được vai trò; user thường thì không", async () => {
  const update = (by, id, role) => as(by, "select admin_set_role($1, $2)", [id, role]);
  await assert.rejects(update(B, B, "admin"), code("42501"));
  await assert.rejects(update(ADMIN, ADMIN, "user"), code("ZK004"));
  await assert.rejects(update(ADMIN, "00000000-0000-0000-0000-0000000000ff", "user"), code("ZK006"));
  await assert.rejects(update(ADMIN, B, "boss"), code("23514"));
  const [job] = await as(B, "insert into jobs (name) values ('Mở') returning id");
  await as(B, "select check_in($1)", [job.id]);
  await assert.rejects(update(ADMIN, B, "admin"), code("ZK005"));
  await as(B, "select check_out()");
  await update(ADMIN, B, "admin");
  await update(ADMIN, B, "user");
  await db.query("update auth.users set email = 'moi@x.vn' where id = $1", [B]);
  assert.equal((await as(ADMIN, "update profiles set full_name = 'Tên khác' where id = $1 returning id", [B])).length, 0);
  await assert.rejects(as(ADMIN, "update profiles set email = 'x@x.vn' where id = $1", [B]), code("42501"));
  const [p] = await as(B, "select * from profiles");
  assert.deepEqual([p.full_name, p.role, p.email], ["Bình", "user", "moi@x.vn"]);
});

test("xoá tài khoản xoá luôn dữ liệu", async () => {
  await db.query("delete from auth.users where id = $1", [A]);
  const { rows } = await db.query("select count(*)::int n from time_entries where user_id = $1", [A]);
  assert.equal(rows[0].n, 0);
});
