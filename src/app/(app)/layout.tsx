import Link from "next/link";
import { logout } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { Credit } from "@/components/credit";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { Nav } from "@/components/nav";
import { requireProfile } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  const name = profile.full_name || profile.email;
  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex items-center justify-between bg-la px-4 py-3 text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:overflow-y-auto lg:p-5">
        <div className="lg:border-b lg:border-white/20 lg:px-2 lg:pt-2 lg:pb-6">
          <Link href="/" aria-label="Zok, trang chính" className="inline-flex focus-visible:outline-white">
            <Logo bare />
          </Link>
        </div>
        <Nav isAdmin={profile.role === "admin"} />
        <div className="flex items-center gap-3 lg:mt-auto lg:border-t lg:border-white/20 lg:py-4">
          <Avatar name={name} className="size-9 text-sm" />
          <div className="hidden min-w-0 flex-1 lg:block">
            <p className="truncate text-sm font-bold">{name}</p>
            <p className="truncate text-xs text-bacha">
              {profile.role === "admin" ? "Quản trị viên" : profile.email}
            </p>
          </div>
          <form action={logout}>
            <button
              className="btn-icon text-white hover:bg-white/10 hover:text-white focus-visible:outline-white"
              aria-label="Đăng xuất"
              title="Đăng xuất"
            >
              <Icon name="logout" />
            </button>
          </form>
        </div>
        <div className="hidden space-y-3 border-t border-white/20 pt-4 lg:block">
          <p className="flex gap-4 text-xs font-semibold text-bacha">
            <Link href="/about" className="hover:text-white focus-visible:outline-white">
              Về chúng tôi
            </Link>
            <Link href="/brand" className="hover:text-white focus-visible:outline-white">
              Thương hiệu
            </Link>
          </p>
          <Credit onGreen />
        </div>
      </aside>
      <main className="mx-auto w-full max-w-6xl space-y-4 px-4 pt-6 pb-28 lg:px-6 lg:pt-7 lg:pb-10">
        {children}
        <Credit className="pt-4 text-center lg:hidden" />
      </main>
    </div>
  );
}
