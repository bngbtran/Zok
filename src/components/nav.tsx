"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icon";

type Item = [href: string, label: string, icon: IconName];

const USER_LINKS: Item[] = [
  ["/", "Chấm công", "clock"],
  ["/jobs", "Công việc", "briefcase"],
  ["/logs", "Log", "list"],
  ["/reports", "Báo cáo", "chart"],
  ["/profile", "Hồ sơ", "user"],
];

const ADMIN_LINKS: Item[] = [
  ["/admin", "Tổng quan", "grid"],
  ["/admin/users", "Người dùng", "users"],
  ["/admin/jobs", "Công việc", "briefcase"],
  ["/profile", "Hồ sơ", "user"],
];

/** Máy tính: danh sách dọc trong cột trái. Điện thoại: thanh tab cố định dưới đáy. */
export function Nav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Chính"
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-surface px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:static lg:flex-col lg:gap-1 lg:border-0 lg:bg-transparent lg:px-0 lg:py-5"
    >
      {(isAdmin ? ADMIN_LINKS : USER_LINKS).map(([href, label, icon]) => {
        const active = href === "/" || href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-bold whitespace-nowrap transition-colors max-[380px]:text-[0.6875rem] max-[350px]:text-[0.625rem] lg:h-11 lg:flex-none lg:flex-row lg:gap-3 lg:px-3.5 lg:py-0 lg:text-sm lg:focus-visible:outline-white ${
              active
                ? "text-link lg:bg-bacha lg:text-dem"
                : "text-muted hover:text-ink lg:text-white/85 lg:hover:bg-white/10 lg:hover:text-white"
            }`}
          >
            <Icon name={icon} className="size-5.5 lg:size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
