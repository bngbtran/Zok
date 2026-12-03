import type { Metadata } from "next";
import Link from "next/link";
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
      <h1>Người dùng</h1>
      <CreateUserForm />
      <section className="card overflow-x-auto">
        <table className="table">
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
                  <Link href={`/admin/users/${user.id}`} className="link">
                    {user.full_name || "(chưa đặt tên)"}
                  </Link>
                </td>
                <td>{user.email}</td>
                <td className="whitespace-nowrap">{user.role === "admin" ? "Quản trị viên" : "Người dùng"}</td>
                <td className="whitespace-nowrap tabular-nums">{formatDate(user.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
