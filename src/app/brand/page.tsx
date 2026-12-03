import type { Metadata } from "next";
import { CopyHex } from "@/components/copy-hex";
import { Logo, LogoMark } from "@/components/logo";
import { PublicShell } from "@/components/public-shell";

export const metadata: Metadata = {
  title: "Thương hiệu",
  description: "Logo, màu sắc, kiểu chữ và giọng văn của Zok.",
};

// Độ rộng mỗi ô tương ứng tỉ lệ dùng màu.
const COLORS = [
  { name: "Lá", hex: "#0B4D3A", use: "Màu chủ đạo: nút chính và lúc đang làm việc.", box: "bg-la text-white sm:flex-[5]" },
  { name: "Bạc hà", hex: "#CDEBD9", use: "Nền các khối lớn, lúc đang nghỉ.", box: "bg-bacha text-dem sm:flex-[4]" },
  { name: "Nắng", hex: "#FFCF5C", use: "Giờ ra và điểm nhấn. Dùng ít.", box: "bg-nang text-dem sm:flex-[3]" },
  { name: "Đêm", hex: "#06261C", use: "Chữ và lựa chọn đang bật.", box: "bg-dem text-white sm:flex-[3]" },
];

const JOB_COLORS = [1, 2, 3, 4, 5, 6, 7, 8];

const LOGO_RULES = [
  "Chừa khoảng trống quanh logo ít nhất bằng một phần tư chiều cao của nó.",
  "Không dùng biểu tượng nhỏ hơn 16 px.",
  "Vạch màu nắng luôn nằm dưới.",
  "Không xoay, kéo méo, đổ bóng hay thêm viền.",
  "Trên nền lá, bỏ ô nền và đặt thẳng chữ Z lên.",
  "Khi chỉ in được một màu, dùng bản đơn sắc.",
];

const VOICE = [
  ["Đã chấm công ra. Tổng thời gian: 2 giờ 5 phút.", "Tuyệt vời! Bạn vừa hoàn thành xuất sắc phiên làm việc!"],
  ["Mật khẩu hiện tại không đúng.", "Rất tiếc, đã có sự cố xác thực xảy ra."],
  ["Bạn chưa có công việc nào đang hoạt động.", "Không có dữ liệu."],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-6 pt-20 sm:pt-28">
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
      {children}
    </section>
  );
}

export default function BrandPage() {
  return (
    <PublicShell>
      <header className="grid items-end gap-x-12 gap-y-5 pt-8 pb-10 sm:pt-14 lg:grid-cols-[3fr_2fr]">
        <h1 className="text-[clamp(2rem,8.5vw,4rem)] leading-[1.12]">Thương hiệu Zok</h1>
        <p className="text-lg text-muted">
          Bảng màu là một khu vườn lúc sáng sớm: lá xanh đậm, bạc hà nhạt và một vệt nắng vàng.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="flex min-h-72 items-center justify-center rounded-3xl bg-la md:min-h-96">
          <LogoMark bare className="size-40 md:size-52" />
        </div>
        <div className="grid gap-4">
          <div className="flex min-h-36 items-center justify-center rounded-3xl bg-bacha text-dem">
            <Logo className="text-5xl" />
          </div>
          <div className="flex min-h-36 items-center justify-center rounded-3xl bg-dem text-white">
            <Logo className="text-5xl" />
          </div>
        </div>
      </div>

      <Section title="Logo">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-6">
            <p className="max-w-prose text-lg leading-relaxed">
              Biểu tượng là chữ Z. Vạch trên là giờ vào, vạch dưới màu nắng là giờ ra, nét chéo nối hai vạch là khoảng
              thời gian bạn đã làm.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="/brand/zok-mark.svg" download className="btn">
                Tải biểu tượng (SVG)
              </a>
              <a href="/brand/zok-mark-mono.svg" download className="btn">
                Tải bản đơn sắc (SVG)
              </a>
            </div>
          </div>
          <ul className="list-disc space-y-2 pl-5 text-muted">
            {LOGO_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="Màu sắc">
        <ul className="flex flex-col gap-4 sm:flex-row">
          {COLORS.map((color) => (
            <li
              key={color.name}
              className={`flex min-w-0 flex-col justify-between gap-8 rounded-3xl p-6 sm:min-h-72 ${color.box}`}
            >
              <div>
                <p className="text-2xl font-bold tracking-tight">{color.name}</p>
                <CopyHex hex={color.hex} />
              </div>
              <p className="text-sm font-medium">{color.use}</p>
            </li>
          ))}
        </ul>
        <div className="grid items-center gap-4 pt-4 lg:grid-cols-2 lg:gap-12">
          <div aria-hidden className="flex h-14 gap-1.5">
            {JOB_COLORS.map((n) => (
              <span key={n} className="flex-1 rounded-xl" style={{ background: `var(--job-${n})` }} />
            ))}
          </div>
          <p className="max-w-prose text-muted">
            Tám công việc đầu tiên nhận lần lượt tám màu này, các việc sau dùng màu xám. Một việc mang cùng một màu ở mọi
            biểu đồ, và luôn có tên đi kèm.
          </p>
        </div>
      </Section>

      <Section title="Kiểu chữ">
        <div className="grid items-end gap-8 lg:grid-cols-2 lg:gap-12">
          <p className="text-5xl leading-[1.15] font-bold tracking-tight sm:text-6xl">Giờ nào việc nấy</p>
          <div className="space-y-3">
            <p className="text-lg leading-relaxed">
              Hôm nay bạn đã làm 6 giờ 45 phút cho ba công việc. Lượt gần nhất kết thúc lúc 17:30.
            </p>
            <p className="text-muted">Chỉ dùng Manrope: nét đậm cho tiêu đề và con số, nét thường cho nội dung.</p>
          </div>
        </div>
      </Section>

      <Section title="Giọng văn">
        <p className="max-w-prose text-lg leading-relaxed">
          Zok nói ngắn, nói đúng việc vừa xảy ra và bước tiếp theo nếu có. Không tung hô, không đổ lỗi.
        </p>
        <table className="table table-fixed">
          <thead>
            <tr>
              <th>Viết thế này</th>
              <th className="whitespace-normal">Không viết thế này</th>
            </tr>
          </thead>
          <tbody>
            {VOICE.map(([good, bad]) => (
              <tr key={good}>
                <td className="font-bold">{good}</td>
                <td className="text-muted">{bad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
    </PublicShell>
  );
}
