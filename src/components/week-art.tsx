// Hình thương hiệu: một tuần làm việc, mỗi cột một ngày, mỗi khối một lượt chấm công.
// Số là độ dài tương đối; màu "" là khoảng nghỉ.
const L = "bg-white";
const T = "bg-bacha";
const S = "bg-nang";
const N = "bg-[#ffb59a]";
const D = "bg-[#4fa37f]";
const WEEK: [string, [number, string][]][] = [
  ["T2", [[1, ""], [4, T], [0.5, ""], [3, S], [2, ""]]],
  ["T3", [[2, ""], [2, L], [3.5, D], [0.5, ""], [2, S], [0.5, ""]]],
  ["T4", [[0.5, ""], [5, T], [1, ""], [1.5, N], [2, ""]]],
  ["T5", [[1.5, ""], [1.5, S], [0.5, ""], [4.5, L], [1.5, ""]]],
  ["T6", [[1, ""], [3, D], [1, ""], [2, T], [2, N], [1, ""]]],
  ["T7", [[4, ""], [3, S], [3.5, ""]]],
  ["CN", [[6, ""], [1.5, L], [3, ""]]],
];

export function WeekArt({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`grid grid-cols-7 gap-2 sm:gap-3 ${className}`}>
      {WEEK.map(([day, blocks]) => (
        <div key={day} className="flex min-h-0 flex-col gap-1.5">
          <div className="flex min-h-0 flex-1 flex-col gap-1.5 rounded-xl bg-white/10 sm:rounded-2xl">
            {blocks.map(([size, color], i) => (
              <span key={i} style={{ flex: `${size} 1 0` }} className={`rounded-xl sm:rounded-2xl ${color}`} />
            ))}
          </div>
          <span className="text-center text-sm font-bold text-white">{day}</span>
        </div>
      ))}
    </div>
  );
}
