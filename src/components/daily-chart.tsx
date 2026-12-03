"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMinutes } from "@/lib/format";
import type { DayTotal } from "@/lib/types";

const shortDay = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;
const fullDay = (day: string) => `${shortDay(day)}/${day.slice(0, 4)}`;

const STEPS = [5, 10, 15, 30, 60, 120, 180, 240, 360, 480, 720];

/** Vạch chia tròn giờ (hoặc tròn phút nếu tổng còn nhỏ), tối đa khoảng 5 vạch. */
function axisTicks(max: number) {
  const step = STEPS.find((s) => max / s <= 5) ?? Math.ceil(max / 3600) * 720;
  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

export function DailyChart({ data, color = "var(--chart)" }: { data: DayTotal[]; color?: string }) {
  const ticks = axisTicks(Math.max(...data.map((d) => d.total_minutes)));
  const inHours = ticks[1] >= 60;
  const tick = { fill: "var(--muted)", fontSize: 12, fontWeight: 600 };
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 288 }}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap={data.length > 90 ? 0 : 2}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="day"
            tickFormatter={shortDay}
            tick={tick}
            tickLine={false}
            axisLine={{ stroke: "var(--axis)" }}
            minTickGap={16}
          />
          <YAxis
            ticks={ticks}
            domain={[0, ticks[ticks.length - 1]]}
            tickFormatter={(m: number) => (inHours ? `${m / 60} giờ` : `${m} phút`)}
            tick={tick}
            tickLine={false}
            axisLine={false}
            width={60}
          />
          <Tooltip
            cursor={{ fill: "var(--line)", opacity: 0.6 }}
            content={({ active, payload }) => {
              const row = payload?.[0]?.payload as DayTotal | undefined;
              if (!active || !row) return null;
              return (
                <div className="rounded-xl bg-dem px-3.5 py-2.5 text-sm text-white">
                  <p className="font-semibold">{formatMinutes(row.total_minutes)}</p>
                  <p className="text-bacha">{fullDay(row.day)}</p>
                </div>
              );
            }}
          />
          <Bar dataKey="total_minutes" fill={color} maxBarSize={28} radius={[6, 6, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
