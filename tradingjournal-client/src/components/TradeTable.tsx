import { AlertTriangle, CandlestickChart, FilterX, NotebookPen, Receipt, RefreshCw } from "lucide-react";
import { Button, Chip, EmptyState, ListSkeleton, formatMoney, formatPrice, formatR, pnlColorClass } from "./ui";
import type { Trade } from "../types";

const outcomeDot: Record<Trade["outcome"], string> = {
  win: "bg-profit",
  loss: "bg-loss",
  breakeven: "bg-muted",
  open: "bg-muted animate-pulse",
};

// Arayuz tamamen Turkce; ham "breakeven"/"open" degerlerini gostermeyelim.
const outcomeLabel: Record<Trade["outcome"], string> = {
  win: "Kazanç",
  loss: "Kayıp",
  breakeven: "Başabaş",
  open: "Açık",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
}

export default function TradeTable({
  trades,
  isLoading,
  isError,
  onRetry,
  hasActiveFilters,
  onClearFilters,
  onSelect,
}: {
  trades: Trade[] | undefined;
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  onSelect: (trade: Trade) => void;
}) {
  if (isLoading) return <ListSkeleton rows={6} height="h-11" />;

  // Hata "bos liste" gibi gosterilirse kullanici verisinin silindigini sanar.
  if (isError) {
    return (
      <div>
        <EmptyState icon={AlertTriangle} tone="error" title="Trade'ler yüklenemedi">
          Sunucuya ulaşılamadı. Backend'in çalıştığından emin ol.
        </EmptyState>
        {onRetry && (
          <div className="flex justify-center pb-2">
            <Button variant="soft" onClick={onRetry}>
              <RefreshCw size={15} /> Tekrar dene
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (!trades || trades.length === 0) {
    // Filtre aktifken "ilk trade'ini ekle" yanlis oneri; kullanici filtreyi
    // unutmussa verisinin gittigini saniyor.
    if (hasActiveFilters) {
      return (
        <div>
          <EmptyState icon={FilterX} title="Filtreyle eşleşen trade yok">
            Aktif filtreleri gevşetmeyi dene.
          </EmptyState>
          {onClearFilters && (
            <div className="flex justify-center pb-2">
              <Button variant="soft" onClick={onClearFilters}>
                <FilterX size={15} /> Filtreleri temizle
              </Button>
            </div>
          )}
        </div>
      );
    }
    return (
      <EmptyState icon={NotebookPen} title="Henüz trade yok">
        Sağ alttaki + butonuyla ilk trade'ini ekle.
      </EmptyState>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.06]">
      <table className="w-full min-w-[620px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-white/[0.06] text-left text-[11px] uppercase tracking-wide text-neutral-500">
            <th className="px-3 py-2.5 font-medium">Durum</th>
            <th className="px-3 py-2.5 font-medium">Tarih</th>
            <th className="px-3 py-2.5 font-medium">Sembol</th>
            <th className="px-3 py-2.5 font-medium">Yön</th>
            {/* Dar ekranda oncelik sirasina gore kolon dusuruyoruz. */}
            <th className="hidden px-3 py-2.5 text-right font-medium lg:table-cell">Giriş</th>
            <th className="hidden px-3 py-2.5 text-right font-medium lg:table-cell">Çıkış</th>
            <th className="px-3 py-2.5 text-right font-medium">PnL</th>
            <th className="px-3 py-2.5 text-right font-medium">R</th>
            <th className="hidden px-3 py-2.5 font-medium md:table-cell">Strateji</th>
            <th className="hidden px-3 py-2.5 font-medium md:table-cell">Görsel</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t) => (
            <tr
              key={t.id}
              onClick={() => onSelect(t)}
              // Trade duzenlemenin tek yolu satira tiklamakti; klavyeyle
              // hicbir kayit acilamiyordu.
              tabIndex={0}
              role="button"
              aria-label={`${t.symbol} ${t.direction} · ${outcomeLabel[t.outcome]} · düzenle`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(t);
                }
              }}
              className="cursor-pointer border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.03] focus-visible:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-accent/60"
            >
              <td className="px-3 py-2.5">
                <span className={`inline-block h-2 w-2 rounded-full ${outcomeDot[t.outcome]}`} />
                <span className="sr-only">{outcomeLabel[t.outcome]}</span>
              </td>
              <td className="px-3 py-2.5 tnum text-neutral-400">{fmtDate(t.tradeDate)}</td>
              <td className="px-3 py-2.5 font-semibold text-neutral-100">{t.symbol}</td>
              <td className="px-3 py-2.5">
                <Chip tone={t.direction === "Long" ? "long" : "short"}>{t.direction}</Chip>
              </td>
              <td className="hidden px-3 py-2.5 num text-right text-neutral-300 lg:table-cell">
                {formatPrice(t.entryPrice)}
              </td>
              <td className="hidden px-3 py-2.5 num text-right text-neutral-300 lg:table-cell">
                {formatPrice(t.exitPrice)}
              </td>
              <td className={`px-3 py-2.5 num text-right font-semibold ${pnlColorClass(t.pnL)}`}>
                {formatMoney(t.pnL, { signed: true })}
              </td>
              <td className={`px-3 py-2.5 num text-right ${pnlColorClass(t.rMultiple)}`}>{formatR(t.rMultiple)}</td>
              <td className="hidden px-3 py-2.5 md:table-cell">
                {/* Accent'i aksiyon/odak icin sakliyoruz; strateji bir etiket. */}
                {t.strategy ? <Chip tone="neutral">{t.strategy}</Chip> : <span className="text-neutral-600">—</span>}
              </td>
              <td className="hidden px-3 py-2.5 md:table-cell">
                {/* Iki ayni ikon ayirt edilemiyordu; artik farkli sekil + baslik. */}
                <div className="flex gap-1.5 text-neutral-500">
                  <CandlestickChart
                    size={15}
                    className={t.hasChartImage ? "text-neutral-300" : "opacity-20"}
                    aria-label={t.hasChartImage ? "Grafik görseli var" : "Grafik görseli yok"}
                  />
                  <Receipt
                    size={15}
                    className={t.hasPnlImage ? "text-neutral-300" : "opacity-20"}
                    aria-label={t.hasPnlImage ? "PnL görseli var" : "PnL görseli yok"}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
