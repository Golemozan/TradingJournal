import { useId } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState, Skeleton, formatMoney } from "./ui";
import { CHART, TOOLTIP_LABEL_STYLE, TOOLTIP_STYLE, formatAxisNumber } from "../theme/chart";
import { TrendingUp } from "lucide-react";
import type { EquityPoint } from "../types";

function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
}

function fmtFullDate(ts: number) {
  return new Date(ts).toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" });
}

export default function EquityCurveChart({
  points,
  isLoading = false,
  isError = false,
}: {
  points: EquityPoint[] | undefined;
  isLoading?: boolean;
  isError?: boolean;
}) {
  // Gradient id'leri global SVG isim alaninda yasiyor; grafik ikinci kez
  // render edilirse sabit id'ler birbirini ezerdi.
  const fillId = useId();
  const strokeId = useId();

  if (isError) {
    return (
      <EmptyState icon={TrendingUp} tone="error" title="Equity eğrisi yüklenemedi">
        Sunucuya ulaşılamadı.
      </EmptyState>
    );
  }
  if (isLoading && !points) return <Skeleton className="h-[260px] w-full" />;
  if (!points || points.length === 0) {
    return (
      <EmptyState icon={TrendingUp} title="Henüz kapanmış trade yok">
        Equity eğrisi ilk kapanan trade'den sonra çizilir.
      </EmptyState>
    );
  }

  const data = points.map((p) => ({ ts: new Date(p.date).getTime(), value: p.cumulativePnl }));

  // Egriyi son noktanin isaretine gore tek renge boyamak yaniltici olurdu:
  // -5000'e inip +50 ile kapanan bir egri bastan sona yesil gorunurdu.
  // Bunun yerine gradyani sifir seviyesinde bolup ustunu kar, altini zarar
  // rengiyle ciziyoruz.
  const values = data.map((d) => d.value);
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const zeroOffset = max === min ? 1 : max / (max - min);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <defs>
          {/* Dolgu: sifirin ustu yesilden saydama, alti saydamdan kirmiziya. */}
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART.profit} stopOpacity={0.35} />
            <stop offset={`${zeroOffset * 100}%`} stopColor={CHART.profit} stopOpacity={0.02} />
            <stop offset={`${zeroOffset * 100}%`} stopColor={CHART.loss} stopOpacity={0.02} />
            <stop offset="100%" stopColor={CHART.loss} stopOpacity={0.35} />
          </linearGradient>
          {/* Cizgi: ayni noktada sert gecis. */}
          <linearGradient id={strokeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset={`${zeroOffset * 100}%`} stopColor={CHART.profit} />
            <stop offset={`${zeroOffset * 100}%`} stopColor={CHART.loss} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART.gridLine} vertical={false} />
        {/* Zaman ekseni gercek olcekli: yogun ve seyrek donemler ayirt edilsin. */}
        <XAxis
          dataKey="ts"
          type="number"
          scale="time"
          domain={["dataMin", "dataMax"]}
          tickFormatter={fmtDate}
          tick={{ fill: CHART.axisTick, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: CHART.axisTick, fontSize: 11 }}
          tickFormatter={formatAxisNumber}
          axisLine={false}
          tickLine={false}
          width={64}
        />
        <ReferenceLine y={0} stroke={CHART.zeroLine} />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          labelFormatter={(ts) => fmtFullDate(Number(ts))}
          formatter={(value) => [formatMoney(Number(value), { signed: true }), "Kümülatif PnL"]}
        />
        <Area type="monotone" dataKey="value" stroke={`url(#${strokeId})`} strokeWidth={2} fill={`url(#${fillId})`} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
