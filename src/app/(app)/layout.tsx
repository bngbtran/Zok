import Link from "next/link";
import { logout } from "@/app/actions";
import { Footer } from "@/components/footer";
import { Logo } from "@/components/logo";
import { Nav } from "@/components/nav";
import { requireProfile } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/" aria-label="Zok, trang chính" className="flex">
            <Logo />
          </Link>
          <Nav isAdmin={profile.role === "admin"} />
          <form action={logout} className="ml-auto flex min-w-0 items-center gap-3">
            <span className="max-w-40 truncate text-sm text-muted">{profile.full_name || profile.email}</span>
            <button className="btn">Đăng xuất</button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">{children}</main>
      <Footer />
    </div>
  );
}
