import { AlertTriangle, Award, CalendarRange, RefreshCw, Skull, Target, TrendingUp } from "lucide-react";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ListSkeleton,
  SectionTitle,
  Skeleton,
  Stat,
  formatMoney,
  formatPercent,
  formatR,
  pnlColorClass,
} from "../components/ui";
import EquityCurveChart from "../components/EquityCurveChart";
import DirectionDonut from "../components/DirectionDonut";
import StrategyBarChart from "../components/StrategyBarChart";
import { useByDirection, useByStrategy, useEquityCurve, useMonthly, useSummary } from "../hooks/useStats";
import type { Trade } from "../types";

function TradeMiniCard({
  trade,
  kind,
  isLoading,
}: {
  trade: Trade | null | undefined;
  kind: "best" | "worst";
  isLoading: boolean;
}) {
  const Icon = kind === "best" ? Award : Skull;
  const label = kind === "best" ? "En İyi Trade" : "En Kötü Trade";
  return (
    <Card flat className="flex flex-col gap-2">
      <span className="eyebrow flex items-center gap-1.5 text-[11px] text-neutral-400">
        <Icon size={13} className={kind === "best" ? "text-profit" : "text-loss"} />
        {label}
      </span>
      {isLoading ? (
        <>
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-6 w-32" />
        </>
      ) : trade ? (
        <>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-100">{trade.symbol}</span>
            <Chip tone={trade.direction === "Long" ? "long" : "short"}>{trade.direction}</Chip>
          </div>
          <div className="flex items-baseline gap-3">
            <span className={`num text-xl font-semibold ${pnlColorClass(trade.pnL)}`}>
              {formatMoney(trade.pnL, { signed: true })}
            </span>
            <span className="num text-xs text-neutral-500">{formatR(trade.rMultiple)}</span>
          </div>
          <p className="truncate text-xs text-neutral-500">{trade.title}</p>
        </>
      ) : (
        <p className="py-1 text-sm text-neutral-500">Henüz kapanmış trade yok</p>
      )}
    </Card>
  );
}

export default function DashboardPage() {
  const summaryQ = useSummary();
  const equityQ = useEquityCurve();
  const strategyQ = useByStrategy();
  const directionQ = useByDirection();
  const monthlyQ = useMonthly();

  const summary = summaryQ.data;

  // Sunucu dustugunde sorgular hata verir ve data undefined kalir. Bunu ele
  // almazsak sayfa "hata" degil "bos hesap" gosterir (Win Rate %0, PnL 0.00)
  // ve kullanici verisinin silindigini saniyor.
  const queries = [summaryQ, equityQ, strategyQ, directionQ, monthlyQ];
  const hasError = queries.some((q) => q.isError);
  const refetchAll = () => queries.forEach((q) => void q.refetch());

  if (hasError) {
    return (
      <div className="pb-16">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-neutral-50">Dashboard</h1>
          <p className="text-sm text-neutral-500">Tüm zamanlar performans özeti</p>
        </div>
        <Card>
          <EmptyState icon={AlertTriangle} tone="error" title="Veriler yüklenemedi">
            Sunucuya ulaşılamadı. Backend'in çalıştığından emin ol.
          </EmptyState>
          <div className="flex justify-center pb-2">
            <Button variant="soft" onClick={refetchAll}>
              <RefreshCw size={15} /> Tekrar dene
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const noTrades = !summaryQ.isLoading && (summary?.totalTrades ?? 0) === 0;

  return (
    <div className="flex flex-col gap-6 pb-16">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-50">Dashboard</h1>
        <p className="text-sm text-neutral-500">Tüm zamanlar performans özeti</p>
      </div>

      {summaryQ.isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[118px] w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
          <Stat
            label="Win Rate"
            value={noTrades ? "—" : formatPercent(summary?.winRate)}
            sub={`${summary?.totalTrades ?? 0} trade`}
            accent="accent"
          />
          <Stat
            label="Toplam PnL"
            value={noTrades ? "—" : formatMoney(summary?.totalPnl ?? 0, { signed: true })}
            accent={summary && summary.totalPnl > 0 ? "profit" : summary && summary.totalPnl < 0 ? "loss" : "neutral"}
          />
          <Stat label="Ort. R-Multiple" value={noTrades ? "—" : formatR(summary?.avgRMultiple)} accent="accent" />
          <Stat
            label="Profit Factor"
            // Sunucu profitFactor'u kayip yokken null donuyor. Bunu dogrudan "∞"
            // yapmak, hic kazanc da yokken (yalnizca basabas ya da acik trade'ler)
            // "sonsuz kar carpani" gosteriyordu. Sonsuz ancak gercek kazanc varsa.
            value={
              noTrades
                ? "—"
                : summary?.profitFactor != null
                  ? summary.profitFactor.toFixed(2)
                  : (summary?.avgWin ?? 0) > 0
                    ? "∞"
                    : "—"
            }
            sub={
              noTrades
                ? undefined
                : `Ort. kazanç ${formatMoney(summary?.avgWin ?? 0)} · Ort. kayıp ${formatMoney(summary?.avgLoss ?? 0)}`
            }
            accent="accent"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle accent="accent">
            <TrendingUp size={12} className="mr-1 inline" /> Equity Eğrisi
          </SectionTitle>
          <EquityCurveChart points={equityQ.data} isLoading={equityQ.isLoading} isError={equityQ.isError} />
        </Card>

        <Card>
          <SectionTitle>Long / Short Dağılımı</SectionTitle>
          <DirectionDonut stats={directionQ.data} isLoading={directionQ.isLoading} isError={directionQ.isError} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle>
            <Target size={12} className="mr-1 inline" /> Stratejiye Göre PnL
          </SectionTitle>
          <StrategyBarChart stats={strategyQ.data} isLoading={strategyQ.isLoading} isError={strategyQ.isError} />
        </Card>

        <div className="flex flex-col gap-4">
          <TradeMiniCard trade={summary?.bestTrade} kind="best" isLoading={summaryQ.isLoading} />
          <TradeMiniCard trade={summary?.worstTrade} kind="worst" isLoading={summaryQ.isLoading} />
        </div>
      </div>

      <Card>
        <SectionTitle>Aylık Özet</SectionTitle>
        {monthlyQ.isLoading ? (
          <ListSkeleton rows={4} height="h-9" />
        ) : monthlyQ.data && monthlyQ.data.length > 0 ? (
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
                {monthlyQ.data.map((m) => (
                  <tr key={m.month} className="border-b border-white/[0.03] last:border-0">
                    <td className="py-2 pr-4 num text-neutral-300">{m.month}</td>
                    <td className="py-2 pr-4 num text-right text-neutral-400">{m.trades}</td>
                    {/* Ustteki Win Rate ile ayni hassasiyet: ikisi de formatPercent. */}
                    <td className="py-2 pr-4 num text-right text-neutral-400">{formatPercent(m.winRate)}</td>
                    <td className={`py-2 pr-4 num text-right font-semibold ${pnlColorClass(m.totalPnl)}`}>
                      {formatMoney(m.totalPnl, { signed: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={CalendarRange} title="Henüz aylık veri yok">
            Trade'ler kapandıkça aylık performans burada birikir.
          </EmptyState>
        )}
      </Card>
    </div>
  );
}
