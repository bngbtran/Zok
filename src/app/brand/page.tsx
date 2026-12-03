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
  { name: "Mận", hex: "#3B1437", use: "Màu chủ đạo: nền lớn, nút chính, chữ trên nền cốm và hồng.", box: "bg-man text-white sm:flex-[5]" },
  { name: "Khói", hex: "#F7F4F8", use: "Nền trang, khoảng nghỉ giữa các khối.", box: "bg-khoi text-man sm:flex-[4]" },
  { name: "Cốm", hex: "#C8DC6C", use: "Giờ vào, hành động bắt đầu.", box: "bg-com text-man sm:flex-[3]" },
  { name: "Hồng", hex: "#F0562B", use: "Giờ ra, hành động kết thúc.", box: "bg-hong text-man sm:flex-[3]" },
];

const LOGO_RULES = [
  "Chừa khoảng trống quanh logo ít nhất bằng một phần tư chiều cao của nó.",
  "Không dùng biểu tượng nhỏ hơn 16 px.",
  "Không đổi chỗ màu cốm và hồng: vào luôn ở trên, ra luôn ở dưới.",
  "Không xoay, kéo méo, đổ bóng hay thêm viền.",
  "Trên nền mận, bỏ ô nền và đặt thẳng chữ Z lên.",
  "Khi chỉ in được một màu, dùng bản đơn sắc.",
];

const VOICE = [
  ["Đã chấm công ra. Tổng thời gian: 2 giờ 5 phút.", "Tuyệt vời! Bạn vừa hoàn thành xuất sắc phiên làm việc!"],
  ["Mật khẩu hiện tại không đúng.", "Rất tiếc, đã có sự cố xác thực xảy ra."],
  ["Bạn chưa có công việc nào đang hoạt động.", "Không có dữ liệu."],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-6">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}

export default function BrandPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:py-16">
        <header className="max-w-2xl space-y-4">
          <h1 className="text-4xl font-bold sm:text-5xl">Thương hiệu Zok</h1>
          <p className="text-lg text-muted">
            Bảng màu lấy từ mùa thu: cốm ăn cùng hồng chín, đặt trên sắc mận sẫm. Cốm là lúc bắt đầu, hồng là lúc xong
            việc.
          </p>
        </header>

        <Section title="Logo">
          <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
            <div className="flex min-h-64 items-center justify-center rounded-2xl bg-khoi ring-1 ring-line">
              <LogoMark className="size-36" />
            </div>
            <div className="grid gap-4">
              <div className="flex min-h-30 items-center justify-center rounded-2xl bg-man text-white">
                <Logo bare className="text-5xl" />
              </div>
              <div className="flex min-h-30 items-center justify-center rounded-2xl bg-com text-man">
                <Logo className="text-5xl" />
              </div>
            </div>
          </div>
          <p className="max-w-prose leading-relaxed">
            Biểu tượng là chữ Z gồm ba nét. Vạch trên màu cốm là giờ vào, vạch dưới màu hồng là giờ ra, nét chéo nối hai
            vạch là khoảng thời gian bạn đã làm.
          </p>
          <ul className="max-w-prose list-disc space-y-2 pl-5 text-muted">
            {LOGO_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <a href="/brand/zok-mark.svg" download className="btn">
              Tải biểu tượng (SVG)
            </a>
            <a href="/brand/zok-mark-mono.svg" download className="btn">
              Tải bản đơn sắc (SVG)
            </a>
          </div>
        </Section>

        <Section title="Màu sắc">
          <ul className="flex flex-col overflow-hidden rounded-2xl ring-1 ring-line sm:flex-row">
            {COLORS.map((color) => (
              <li key={color.name} className={`flex flex-col justify-between gap-6 p-5 sm:min-h-72 ${color.box}`}>
                <div>
                  <p className="font-display text-2xl font-semibold">{color.name}</p>
                  <CopyHex hex={color.hex} />
                </div>
                <p className="text-sm">{color.use}</p>
              </li>
            ))}
          </ul>
          <p className="max-w-prose leading-relaxed text-muted">
            Chữ trên nền cốm và nền hồng luôn là màu mận, không dùng chữ trắng. Thông báo lỗi dùng màu đỏ riêng, không dùng
            hồng, để giờ ra không bị hiểu nhầm là lỗi.
          </p>
        </Section>

        <Section title="Kiểu chữ">
          <div className="grid gap-10 md:grid-cols-2">
            <div className="space-y-3">
              <p className="font-display text-5xl leading-tight font-bold tracking-tight">Giờ nào việc nấy</p>
              <p className="text-muted">Bricolage Grotesque, dùng cho tên thương hiệu và tiêu đề.</p>
            </div>
            <div className="space-y-3">
              <p className="text-lg leading-relaxed">
                Hôm nay bạn đã làm 6 giờ 45 phút cho ba công việc. Lượt gần nhất kết thúc lúc 17:30.
              </p>
              <p className="text-muted">Be Vietnam Pro, dùng cho nội dung, nút bấm và số liệu.</p>
            </div>
          </div>
        </Section>

        <Section title="Giọng văn">
          <p className="max-w-prose leading-relaxed">
            Zok nói ngắn, nói đúng việc vừa xảy ra và bước tiếp theo nếu có. Không tung hô, không đổ lỗi.
          </p>
          <div>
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
                    <td className="w-1/2 font-medium">{good}</td>
                    <td className="text-muted">{bad}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    </PublicShell>
  );
}
