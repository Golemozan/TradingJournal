import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState, Skeleton, formatMoney } from "./ui";
import { CHART, TOOLTIP_LABEL_STYLE, TOOLTIP_STYLE, formatAxisNumber } from "../theme/chart";
import { BarChart3 } from "lucide-react";
import type { StrategyStat } from "../types";

export default function StrategyBarChart({
  stats,
  isLoading = false,
  isError = false,
}: {
  stats: StrategyStat[] | undefined;
  isLoading?: boolean;
  isError?: boolean;
}) {
  if (isError) {
    return (
      <EmptyState icon={BarChart3} tone="error" title="Strateji verisi yüklenemedi">
        Sunucuya ulaşılamadı.
      </EmptyState>
    );
  }
  if (isLoading && !stats) return <Skeleton className="h-[200px] w-full" />;
  if (!stats || stats.length === 0) {
    return (
      <EmptyState icon={BarChart3} title="Strateji verisi yok">
        Trade'lere strateji etiketi eklendikçe burada karşılaştırma görünür.
      </EmptyState>
    );
  }

  const data = [...stats].sort((a, b) => b.totalPnl - a.totalPnl);
  const height = Math.max(160, data.length * 40);

  // Kategori ekseni genisligini icerikten turet: sabit 110px kisa adlarda
  // yer israfi, uzun adlarda kirpma demekti.
  const longestLabel = Math.max(...data.map((d) => d.strategy.length));
  const axisWidth = Math.min(140, Math.max(70, longestLabel * 7 + 12));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
        <CartesianGrid horizontal={false} stroke={CHART.gridLine} />
        <XAxis
          type="number"
          tick={{ fill: CHART.axisTick, fontSize: 11 }}
          tickFormatter={formatAxisNumber}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="strategy"
          tick={{ fill: CHART.categoryTick, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={axisWidth}
        />
        {/* Barlar hem pozitif hem negatif olabiliyor; nereden basladiklari
            gorunmeden buyuklukleri karsilastirilamaz. */}
        <ReferenceLine x={0} stroke={CHART.zeroLine} />
        <Tooltip
          cursor={{ fill: CHART.cursorFill }}
          contentStyle={TOOLTIP_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          formatter={(value) => [formatMoney(Number(value), { signed: true }), "Toplam PnL"]}
        />
        <Bar dataKey="totalPnl" radius={[0, 6, 6, 0]}>
          {data.map((d) => (
            <Cell key={d.strategy} fill={d.totalPnl >= 0 ? CHART.profit : CHART.loss} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
