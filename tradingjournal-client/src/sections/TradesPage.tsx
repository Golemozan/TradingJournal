import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import TradeFilterBar from "../components/TradeFilterBar";
import TradeTable from "../components/TradeTable";
import TradePanel from "../components/TradePanel";
import { useTradeFilters } from "../hooks/useTradeFilters";
import { useTradesList } from "../hooks/useTrades";
import { useDebounce } from "../hooks/useDebounce";
import type { Trade } from "../types";

export default function TradesPage() {
  const {
    filters,
    setSymbol,
    setDirection,
    setStrategy,
    setOutcome,
    setFrom,
    setTo,
    clearFilters,
    hasActiveFilters,
  } = useTradeFilters();

  const [symbolInput, setSymbolInput] = useState(filters.symbol ?? "");
  const debouncedSymbol = useDebounce(symbolInput);

  useEffect(() => {
    setSymbol(debouncedSymbol);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSymbol]);

  // Filtreler URL'de tutuluyor. Geri/ileri tusu ya da kayitli bir link
  // acildiginda liste yeni filtreye gecerken input eski degerde kaliyordu —
  // gorunen filtre ile gercek filtre ayrisiyordu.
  useEffect(() => {
    const fromUrl = filters.symbol ?? "";
    if (fromUrl !== debouncedSymbol) setSymbolInput(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.symbol]);

  const { data: trades, isLoading, isError, refetch } = useTradesList(filters);

  const [panelOpen, setPanelOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);

  const openNew = () => {
    setEditingTrade(null);
    setPanelOpen(true);
  };

  const openEdit = (trade: Trade) => {
    setEditingTrade(trade);
    setPanelOpen(true);
  };

  return (
    <div className="relative flex flex-col gap-5 pb-24">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-50">Trade'ler</h1>
        {/* Uc durum ayri: hata halinde sonsuza kadar "Yukleniyor..." yaziyordu. */}
        <p className="text-sm text-neutral-500">
          {isLoading ? "Yükleniyor…" : isError ? "Yüklenemedi" : `${trades?.length ?? 0} kayıt`}
        </p>
      </div>

      <TradeFilterBar
        symbol={symbolInput}
        onSymbol={setSymbolInput}
        direction={filters.direction}
        onDirection={setDirection}
        strategy={filters.strategy}
        onStrategy={setStrategy}
        outcome={filters.outcome}
        onOutcome={setOutcome}
        from={filters.from}
        onFrom={setFrom}
        to={filters.to}
        onTo={setTo}
        hasActiveFilters={hasActiveFilters}
        onClear={clearFilters}
      />

      <TradeTable
        trades={trades}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => void refetch()}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        onSelect={openEdit}
      />

      <button
        type="button"
        onClick={openNew}
        aria-label="Yeni trade ekle"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accentink shadow-glow transition-transform hover:scale-105 active:scale-95"
      >
        <Plus size={26} />
      </button>

      <TradePanel trade={editingTrade} open={panelOpen} onClose={() => setPanelOpen(false)} />
    </div>
  );
}
