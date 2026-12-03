import type { Metadata } from "next";
import { Avatar } from "@/components/avatar";
import { PageHeader } from "@/components/page-header";
import { EmailForm, PasswordForm, ProfileForm } from "@/components/profile-form";
import { requireProfile } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Hồ sơ" };

export default async function ProfilePage() {
  const profile = await requireProfile();
  const name = profile.full_name || profile.email;
  return (
    <>
      <PageHeader title="Hồ sơ" />
      <section className="flex flex-wrap items-center gap-5 rounded-3xl bg-bacha p-6 text-dem sm:p-8">
        <Avatar name={name} className="size-20 text-4xl" />
        <div className="min-w-0 space-y-1">
          <h2 className="text-2xl break-words">{name}</h2>
          <p className="font-medium break-words">{profile.email}</p>
          <p className="text-sm font-medium">
            {profile.role === "admin" ? "Quản trị viên" : "Người dùng"}, tham gia ngày {formatDate(profile.created_at)}
          </p>
        </div>
      </section>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="grid min-w-0 gap-4">
          <section className="card space-y-5">
            <h2>Thông tin cá nhân</h2>
            <ProfileForm fullName={profile.full_name} />
          </section>
          <section className="card space-y-5">
            <div className="space-y-1">
              <h2>Đổi email đăng nhập</h2>
              <p className="text-sm break-words text-muted">Đang dùng: {profile.email}</p>
            </div>
            <EmailForm />
          </section>
        </div>
        <section className="card space-y-5">
          <h2>Đổi mật khẩu</h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
