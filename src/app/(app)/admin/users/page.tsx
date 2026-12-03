import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { PageHeader } from "@/components/page-header";
import { CreateUserForm } from "@/components/user-forms";
import { requireAdmin } from "@/lib/auth";
import { getProfiles } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Người dùng" };

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await getProfiles();
  return (
    <>
      <PageHeader title="Người dùng">
        <CreateUserForm />
      </PageHeader>
      <section className="card overflow-x-auto">
        <table className="table table-stack">
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Vai trò</th>
              <th>Ngày tham gia</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link href={`/admin/users/${user.id}`} className="link flex items-center gap-3 md:whitespace-nowrap">
                    <Avatar name={user.full_name || user.email} className="size-8 text-sm" />
                    {user.full_name || "(chưa đặt tên)"}
                  </Link>
                </td>
                <td data-label="Email">{user.email}</td>
                <td data-label="Vai trò">
                  <span className={`badge ${user.role === "admin" ? "badge-on" : ""}`}>
                    {user.role === "admin" ? "Quản trị viên" : "Người dùng"}
                  </span>
                </td>
                <td data-label="Ngày tham gia" className="whitespace-nowrap tabular-nums">{formatDate(user.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
