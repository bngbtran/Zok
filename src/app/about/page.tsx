import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { PublicShell } from "@/components/public-shell";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description: "Zok là công cụ chấm công theo giờ cho người làm nhiều công việc khác nhau.",
};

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
      <section className="bg-man text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-10 px-4 py-16 sm:py-24">
          <div>
            <h1 className="max-w-3xl text-4xl leading-tight font-bold sm:text-6xl sm:leading-[1.1]">
              Làm bao lâu,
              <br />
              ghi đúng bấy nhiêu.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-man-soft">
              Zok là công cụ chấm công theo giờ, dành cho người làm nhiều công việc và muốn biết thời gian của mình đã đi
              đâu.
            </p>
            <Link
              href="/signup"
              className="mt-8 inline-flex rounded-lg bg-com px-5 py-3 font-semibold text-man transition-opacity hover:opacity-90"
            >
              Tạo tài khoản
            </Link>
          </div>
          <LogoMark bare className="hidden size-64 shrink-0 md:block" />
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-16 px-4 py-16">
        <section className="grid gap-4 md:grid-cols-[1fr_2fr] md:gap-12">
          <h2 className="text-2xl">Vì sao có Zok</h2>
          <div className="max-w-prose space-y-4 leading-relaxed">
            <p>
              Khi làm nhiều việc trong một ngày, cuối tháng rất khó nhớ mình đã dành bao nhiêu giờ cho việc nào. Ghi ra
              giấy thì quên, cộng tay thì sai.
            </p>
            <p>
              Zok rút việc đó về hai lần bấm: một lần khi bắt đầu, một lần khi xong. Phần cộng giờ, xếp theo công việc và
              vẽ biểu đồ là của Zok.
            </p>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-12">
          <h2 className="text-2xl">Cách Zok tính giờ</h2>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {RULES.map((rule) => (
              <div key={rule.title} className="space-y-1.5">
                <dt className="font-semibold">{rule.title}</dt>
                <dd className="leading-relaxed text-muted">{rule.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-12">
          <h2 className="text-2xl">Ai xem được gì</h2>
          <dl className="divide-y divide-line border-y border-line">
            {ACCESS.map(([who, what]) => (
              <div key={who} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                <dt className="font-semibold">{who}</dt>
                <dd className="text-muted">{what}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p>
          Logo, màu và kiểu chữ của Zok được giải thích ở trang{" "}
          <Link href="/brand" className="link">
            Thương hiệu
          </Link>
          .
        </p>
      </div>
    </PublicShell>
  );
}
