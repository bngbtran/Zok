import type { Metadata } from "next";
import { PasswordForm, ProfileForm } from "@/components/profile-form";
import { requireProfile } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Hồ sơ" };

export default async function ProfilePage() {
  const profile = await requireProfile();
  const rows = [
    ["Email", profile.email],
    ["Vai trò", profile.role === "admin" ? "Quản trị viên" : "Người dùng"],
    ["Ngày tham gia", formatDate(profile.created_at)],
  ];
  return (
    <>
      <h1>Hồ sơ</h1>
      <section className="card max-w-md space-y-5">
        <dl className="space-y-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <ProfileForm fullName={profile.full_name} />
      </section>
      <section className="card max-w-md space-y-4">
        <h2>Đổi mật khẩu</h2>
        <PasswordForm />
      </section>
    </>
  );
}
