import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "./ui";
import { TrendingUp } from "lucide-react";
import type { EquityPoint } from "../types";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
}

export default function EquityCurveChart({ points }: { points: EquityPoint[] | undefined }) {
  if (!points || points.length === 0) {
    return <EmptyState icon={TrendingUp} title="Henüz kapanmış trade yok">Equity eğrisi ilk kapanan trade'den sonra çizilir.</EmptyState>;
  }

  const data = points.map((p) => ({ date: fmtDate(p.date), value: p.cumulativePnl }));
  const isPositive = data[data.length - 1].value >= 0;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isPositive ? "#22C55E" : "#EF4444"} stopOpacity={0.35} />
            <stop offset="100%" stopColor={isPositive ? "#22C55E" : "#EF4444"} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} width={56} />
        <ReferenceLine y={0} stroke="rgba(255,255,255,0.2)" />
        <Tooltip
          contentStyle={{ background: "#131A26", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, fontSize: 12 }}
          labelStyle={{ color: "#94A3B8" }}
          formatter={(value) => [Number(value).toFixed(2), "Kümülatif PnL"]}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={isPositive ? "#22C55E" : "#EF4444"}
          strokeWidth={2}
          fill="url(#equityFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
