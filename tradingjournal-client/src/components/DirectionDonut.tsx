import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { EmptyState, Skeleton, formatMoney } from "./ui";
import { CHART, TOOLTIP_LABEL_STYLE, TOOLTIP_STYLE } from "../theme/chart";
import { PieChart as PieChartIcon } from "lucide-react";
import type { DirectionStats } from "../types";

export default function DirectionDonut({
  stats,
  isLoading = false,
  isError = false,
}: {
  stats: DirectionStats | undefined;
  isLoading?: boolean;
  isError?: boolean;
}) {
  if (isError) {
    return (
      <EmptyState icon={PieChartIcon} tone="error" title="Yön verisi yüklenemedi">
        Sunucuya ulaşılamadı.
      </EmptyState>
    );
  }
  if (isLoading && !stats) return <Skeleton className="h-[200px] w-full" />;

  const longCount = stats?.long.trades ?? 0;
  const shortCount = stats?.short.trades ?? 0;
  const total = longCount + shortCount;

  // Toplam 0 iken recharts hicbir dilim cizmiyordu; geriye ortasi bos bir
  // delik ve "Long 0 · Short 0" legend'i kaliyordu.
  if (total === 0) {
    return (
      <EmptyState icon={PieChartIcon} title="Yön verisi yok">
        İlk trade eklendiğinde long/short dağılımı burada görünür.
      </EmptyState>
    );
  }

  const data = [
    { name: "Long", value: longCount, color: CHART.long, pnl: stats?.long.totalPnl },
    { name: "Short", value: shortCount, color: CHART.short, pnl: stats?.short.totalPnl },
  ];

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={3} strokeWidth={0}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            formatter={(value, name, item) => {
              const pnl = item?.payload?.pnl as number | undefined;
              const share = total > 0 ? Math.round((Number(value) / total) * 100) : 0;
              return [`${value} trade · %${share} · ${formatMoney(pnl, { signed: true })}`, name];
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* Merkez etiketi sadece halkanin uzerine otursun; inset-0 legend'i de
          kapsadigi icin yaziyi asagi kaydiriyordu. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[200px] flex-col items-center justify-center">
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
