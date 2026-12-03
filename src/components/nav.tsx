"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const USER_LINKS = [
  ["/", "Chấm công"],
  ["/jobs", "Công việc"],
  ["/logs", "Log"],
  ["/reports", "Báo cáo"],
  ["/profile", "Hồ sơ"],
] as const;

const ADMIN_LINKS = [
  ["/admin", "Tổng quan"],
  ["/admin/users", "Người dùng"],
  ["/admin/jobs", "Công việc"],
  ["/profile", "Hồ sơ"],
] as const;

export function Nav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const links = isAdmin ? ADMIN_LINKS : USER_LINKS;
  return (
    <nav className="order-last flex w-full gap-1 overflow-x-auto md:order-none md:w-auto">
      {links.map(([href, label]) => {
        const active = href === "/" || href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
              active ? "bg-accent text-on-accent" : "text-muted hover:bg-accent-soft hover:text-ink"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
