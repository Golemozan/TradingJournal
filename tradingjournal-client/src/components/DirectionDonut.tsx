import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { DirectionStats } from "../types";

export default function DirectionDonut({ stats }: { stats: DirectionStats | undefined }) {
  const longCount = stats?.long.trades ?? 0;
  const shortCount = stats?.short.trades ?? 0;
  const total = longCount + shortCount;

  const data = [
    { name: "Long", value: longCount, color: "#22C55E" },
    { name: "Short", value: shortCount, color: "#F97316" },
  ];

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={total > 0 ? 3 : 0} strokeWidth={0}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: "#131A26", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, fontSize: 12 }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-xl text-neutral-100">{total}</span>
        <span className="text-[11px] text-neutral-500">trade</span>
      </div>
      <div className="mt-2 flex justify-center gap-4 text-xs">
        <span className="flex items-center gap-1.5 text-neutral-400">
          <span className="h-2 w-2 rounded-full bg-long" /> Long {longCount}
        </span>
        <span className="flex items-center gap-1.5 text-neutral-400">
          <span className="h-2 w-2 rounded-full bg-short" /> Short {shortCount}
        </span>
      </div>
    </div>
  );
}
