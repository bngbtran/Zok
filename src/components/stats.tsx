type Props = { items: [label: string, value: string | number][] };

/** Dải số liệu chính, số đầu tiên nổi bật nhất. */
export function Stats({ items }: Props) {
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-[2fr_1fr_1fr]">
      {items.map(([label, value], i) => (
        <div
          key={label}
          className={`flex min-w-0 flex-col justify-between gap-3 rounded-3xl p-5 sm:p-6 ${i === 0 ? "bg-lam text-white max-sm:col-span-2" : "bg-surface"}`}
        >
          <dt className={`text-sm font-semibold ${i === 0 ? "text-troi" : "text-muted"}`}>{label}</dt>
          <dd className="text-3xl font-bold tracking-tight sm:text-4xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
