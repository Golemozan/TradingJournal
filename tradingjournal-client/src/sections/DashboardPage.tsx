import { Award, Skull, Target, TrendingUp } from "lucide-react";
import { Card, Chip, SectionTitle, Skeleton, Stat, formatMoney, formatR, pnlColorClass } from "../components/ui";
import EquityCurveChart from "../components/EquityCurveChart";
import DirectionDonut from "../components/DirectionDonut";
import StrategyBarChart from "../components/StrategyBarChart";
import { useByDirection, useByStrategy, useEquityCurve, useMonthly, useSummary } from "../hooks/useStats";
import type { Trade } from "../types";

function TradeMiniCard({ trade, kind }: { trade: Trade | null | undefined; kind: "best" | "worst" }) {
  const Icon = kind === "best" ? Award : Skull;
  const label = kind === "best" ? "En İyi Trade" : "En Kötü Trade";
  return (
    <Card flat className="flex flex-col gap-2">
      <span className="eyebrow flex items-center gap-1.5 text-[11px] text-neutral-400">
        <Icon size={13} className={kind === "best" ? "text-profit" : "text-loss"} />
        {label}
      </span>
      {trade ? (
        <>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-100">{trade.symbol}</span>
            <Chip tone={trade.direction === "Long" ? "long" : "short"}>{trade.direction}</Chip>
          </div>
          <div className="flex items-baseline gap-3">
            <span className={`num text-xl font-semibold ${pnlColorClass(trade.pnL)}`}>{formatMoney(trade.pnL, { signed: true })}</span>
            <span className="num text-xs text-neutral-500">{formatR(trade.rMultiple)}</span>
          </div>
          <p className="truncate text-xs text-neutral-500">{trade.title}</p>
        </>
      ) : (
        <p className="text-sm text-neutral-600">Veri yok</p>
      )}
    </Card>
  );
}

export default function DashboardPage() {
  const { data: summary, isLoading: loadingSummary } = useSummary();
  const { data: equity } = useEquityCurve();
  const { data: byStrategy } = useByStrategy();
  const { data: byDirection } = useByDirection();
  const { data: monthly } = useMonthly();

  return (
    <div className="flex flex-col gap-6 pb-16">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-50">Dashboard</h1>
        <p className="text-sm text-neutral-500">Tüm zamanlar performans özeti</p>
      </div>

      {loadingSummary ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat
            label="Win Rate"
            value={`${(summary?.winRate ?? 0).toFixed(1)}%`}
            sub={`${summary?.totalTrades ?? 0} trade`}
            accent="accent"
          />
          <Stat
            label="Toplam PnL"
            value={formatMoney(summary?.totalPnl ?? 0, { signed: true })}
            accent={summary && summary.totalPnl > 0 ? "profit" : summary && summary.totalPnl < 0 ? "loss" : "neutral"}
          />
          <Stat
            label="Ort. R-Multiple"
            value={formatR(summary?.avgRMultiple ?? null)}
            accent="accent"
          />
          <Stat
            label="Profit Factor"
            value={summary?.profitFactor != null ? summary.profitFactor.toFixed(2) : "∞"}
            sub={`Ort. kazanç ${formatMoney(summary?.avgWin ?? 0)} · Ort. kayıp ${formatMoney(summary?.avgLoss ?? 0)}`}
            accent="accent"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle accent="accent">
            <TrendingUp size={12} className="mr-1 inline" /> Equity Eğrisi
          </SectionTitle>
          <EquityCurveChart points={equity} />
        </Card>

        <Card>
          <SectionTitle>Long / Short Dağılımı</SectionTitle>
          <DirectionDonut stats={byDirection} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle>
            <Target size={12} className="mr-1 inline" /> Stratejiye Göre PnL
          </SectionTitle>
          <StrategyBarChart stats={byStrategy} />
        </Card>

        <div className="flex flex-col gap-4">
          <TradeMiniCard trade={summary?.bestTrade} kind="best" />
          <TradeMiniCard trade={summary?.worstTrade} kind="worst" />
        </div>
      </div>

      <Card>
        <SectionTitle>Aylık Özet</SectionTitle>
        {monthly && monthly.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left text-[11px] uppercase tracking-wide text-neutral-500">
                  <th className="py-2 pr-4 font-medium">Ay</th>
                  <th className="py-2 pr-4 text-right font-medium">Trade</th>
                  <th className="py-2 pr-4 text-right font-medium">Win Rate</th>
                  <th className="py-2 pr-4 text-right font-medium">Toplam PnL</th>
                </tr>
              </thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.month} className="border-b border-white/[0.03] last:border-0">
                    <td className="py-2 pr-4 num text-neutral-300">{m.month}</td>
                    <td className="py-2 pr-4 num text-right text-neutral-400">{m.trades}</td>
                    <td className="py-2 pr-4 num text-right text-neutral-400">{m.winRate.toFixed(0)}%</td>
                    <td className={`py-2 pr-4 num text-right font-semibold ${pnlColorClass(m.totalPnl)}`}>
                      {formatMoney(m.totalPnl, { signed: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-4 text-sm text-neutral-600">Henüz aylık veri yok.</p>
        )}
      </Card>
    </div>
  );
}
