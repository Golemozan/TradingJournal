import { Image, ImageOff } from "lucide-react";
import { Chip, EmptyState, ListSkeleton, formatMoney, formatR, pnlColorClass } from "./ui";
import type { Trade } from "../types";

const outcomeDot: Record<Trade["outcome"], string> = {
  win: "bg-profit",
  loss: "bg-loss",
  breakeven: "bg-neutral-500",
  open: "bg-accent animate-pulse",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
}

export default function TradeTable({
  trades,
  isLoading,
  onSelect,
}: {
  trades: Trade[] | undefined;
  isLoading: boolean;
  onSelect: (trade: Trade) => void;
}) {
  if (isLoading) return <ListSkeleton rows={6} height="h-11" />;

  if (!trades || trades.length === 0) {
    return (
      <EmptyState icon={ImageOff} title="Henüz trade yok">
        Sağ alttaki + butonuyla ilk trade'ini ekle.
      </EmptyState>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.06]">
      <table className="w-full min-w-[900px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-white/[0.06] text-left text-[11px] uppercase tracking-wide text-neutral-500">
            <th className="px-3 py-2.5 font-medium">Durum</th>
            <th className="px-3 py-2.5 font-medium">Tarih</th>
            <th className="px-3 py-2.5 font-medium">Sembol</th>
            <th className="px-3 py-2.5 font-medium">Yön</th>
            <th className="px-3 py-2.5 text-right font-medium">Giriş</th>
            <th className="px-3 py-2.5 text-right font-medium">Çıkış</th>
            <th className="px-3 py-2.5 text-right font-medium">PnL</th>
            <th className="px-3 py-2.5 text-right font-medium">R</th>
            <th className="px-3 py-2.5 font-medium">Strateji</th>
            <th className="px-3 py-2.5 font-medium">Görsel</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t) => (
            <tr
              key={t.id}
              onClick={() => onSelect(t)}
              className="cursor-pointer border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.03]"
            >
              <td className="px-3 py-2.5">
                <span className={`inline-block h-2 w-2 rounded-full ${outcomeDot[t.outcome]}`} title={t.outcome} />
              </td>
              <td className="px-3 py-2.5 tnum text-neutral-400">{fmtDate(t.tradeDate)}</td>
              <td className="px-3 py-2.5 font-semibold text-neutral-100">{t.symbol}</td>
              <td className="px-3 py-2.5">
                <Chip tone={t.direction === "Long" ? "long" : "short"}>{t.direction === "Long" ? "Long" : "Short"}</Chip>
              </td>
              <td className="px-3 py-2.5 num text-right text-neutral-300">{t.entryPrice}</td>
              <td className="px-3 py-2.5 num text-right text-neutral-300">{t.exitPrice ?? "—"}</td>
              <td className={`px-3 py-2.5 num text-right font-semibold ${pnlColorClass(t.pnL)}`}>
                {formatMoney(t.pnL, { signed: true })}
              </td>
              <td className={`px-3 py-2.5 num text-right ${pnlColorClass(t.rMultiple)}`}>{formatR(t.rMultiple)}</td>
              <td className="px-3 py-2.5">
                {t.strategy ? <Chip tone="accent">{t.strategy}</Chip> : <span className="text-neutral-600">—</span>}
              </td>
              <td className="px-3 py-2.5">
                <div className="flex gap-1 text-neutral-500">
                  <Image size={14} className={t.hasChartImage ? "text-accent" : "opacity-25"} />
                  <Image size={14} className={t.hasPnlImage ? "text-profit" : "opacity-25"} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
