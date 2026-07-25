import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "./ui";
import { BarChart3 } from "lucide-react";
import type { StrategyStat } from "../types";

export default function StrategyBarChart({ stats }: { stats: StrategyStat[] | undefined }) {
  if (!stats || stats.length === 0) {
    return <EmptyState icon={BarChart3} title="Strateji verisi yok">Trade'lere strateji etiketi eklendikçe burada karşılaştırma görünür.</EmptyState>;
  }

  const data = [...stats].sort((a, b) => b.totalPnl - a.totalPnl);
  const height = Math.max(160, data.length * 40);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
        <XAxis type="number" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="strategy"
          tick={{ fill: "#94A3B8", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={110}
        />
        <Tooltip
          cursor={{ fill: "rgba(255,255,255,0.04)" }}
          contentStyle={{ background: "#131A26", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, fontSize: 12 }}
          formatter={(value) => [Number(value).toFixed(2), "Toplam PnL"]}
        />
        <Bar dataKey="totalPnl" radius={[0, 6, 6, 0]}>
          {data.map((d) => (
            <Cell key={d.strategy} fill={d.totalPnl >= 0 ? "#22C55E" : "#EF4444"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
