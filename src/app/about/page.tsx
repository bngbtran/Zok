import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/public-shell";
import { WeekArt } from "@/components/week-art";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description: "Zok là công cụ chấm công theo giờ cho người làm nhiều công việc khác nhau.",
};

const EXAMPLE = [
  { label: "Bấm vào", value: "08:02:11", note: "Chọn công việc rồi bắt đầu.", box: "bg-bacha" },
  { label: "Bấm ra", value: "11:45:10", note: "Xong việc thì kết thúc lượt.", box: "bg-nang" },
  { label: "Zok ghi", value: "3 giờ 43 phút", note: "Lẻ 59 giây nên tính thêm một phút.", box: "bg-la text-white" },
];

const RULES = [
  {
    title: "Giờ do hệ thống ghi",
    body: "Lúc bạn bấm vào hay ra, Zok lấy giờ của máy chủ. Đồng hồ điện thoại chạy sai cũng không làm lệch công.",
  },
  {
    title: "Làm tròn một cách duy nhất",
    body: "Lẻ hơn 30 giây thì tính thêm một phút, từ 30 giây trở xuống thì bỏ. Ai cũng tính như nhau, lượt nào cũng vậy.",
  },
  {
    title: "Mỗi lúc một công việc",
    body: "Bạn chấm ra khỏi việc này rồi mới vào việc khác, nên không có giờ nào bị tính hai lần.",
  },
  {
    title: "Log không sửa được",
    body: "Người dùng và quản trị viên đều không sửa được log trong ứng dụng. Con số bạn thấy là con số đã ghi.",
  },
];

const ACCESS = [
  ["Bạn", "Xem và quản lý công việc, log, báo cáo của riêng mình."],
  ["Quản trị viên", "Xem log và báo cáo của mọi người, quản lý tài khoản và công việc. Không xem được mật khẩu, không chấm công thay ai."],
  ["Người dùng khác", "Không thấy gì của bạn."],
];

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="grid items-end gap-x-12 gap-y-6 pt-8 pb-10 sm:pt-14 lg:grid-cols-[auto_minmax(0,1fr)]">
        <h1 className="text-[clamp(2rem,8.5vw,4rem)] leading-[1.12]">
          Làm bao lâu,
          <br />
          ghi đúng bấy nhiêu.
        </h1>
        <div className="space-y-6">
          <p className="max-w-md text-lg text-muted">
            Zok là công cụ chấm công theo giờ, dành cho người làm nhiều công việc và muốn biết thời gian của mình đã đi
            đâu.
          </p>
          <Link href="/signup" className="btn-primary h-12 px-6 text-base">
            Tạo tài khoản
          </Link>
        </div>
      </section>
      <div className="rounded-3xl bg-la p-4 sm:p-8">
        <WeekArt className="h-72 sm:h-96" />
      </div>

      <section className="space-y-8 pt-20 sm:pt-28">
        <div className="max-w-2xl space-y-4">
          <h2 className="text-3xl sm:text-4xl">Mỗi lượt chỉ cần hai lần bấm</h2>
          <p className="text-lg text-muted">
            Làm nhiều việc trong một ngày, cuối tháng rất khó nhớ việc nào mất bao nhiêu giờ. Zok cộng giờ, xếp theo công
            việc và vẽ biểu đồ giúp bạn.
          </p>
        </div>
        <dl className="grid gap-4 text-dem md:grid-cols-3">
          {EXAMPLE.map((step) => (
            <div key={step.label} className={`flex min-h-52 flex-col justify-between gap-8 rounded-3xl p-6 ${step.box}`}>
              <dt className="text-lg font-bold">{step.label}</dt>
              <dd>
                <p className="text-4xl font-bold tracking-tight tabular-nums">{step.value}</p>
                <p className="mt-2 font-medium">{step.note}</p>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-8 pt-20 sm:pt-28">
        <h2 className="text-3xl sm:text-4xl">Cách Zok tính giờ</h2>
        <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {RULES.map((rule) => (
            <div key={rule.title} className="space-y-2">
              <dt className="text-lg leading-snug font-bold tracking-tight">{rule.title}</dt>
              <dd className="leading-relaxed text-muted">{rule.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20 grid gap-8 rounded-3xl bg-tint p-6 sm:mt-28 sm:p-10 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl sm:text-4xl">Ai xem được gì</h2>
        <dl className="divide-y divide-axis">
          {ACCESS.map(([who, what]) => (
            <div key={who} className="grid gap-1 py-5 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="font-bold">{who}</dt>
              <dd className="text-muted">{what}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PublicShell>
  );
}
