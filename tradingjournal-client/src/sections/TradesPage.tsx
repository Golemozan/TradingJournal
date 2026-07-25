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

  const { data: trades, isLoading } = useTradesList(filters);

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-50">Trade'ler</h1>
          <p className="text-sm text-neutral-500">
            {trades ? `${trades.length} kayıt` : "Yükleniyor..."}
          </p>
        </div>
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
        onClear={() => {
          setSymbolInput("");
          clearFilters();
        }}
      />

      <TradeTable trades={trades} isLoading={isLoading} onSelect={openEdit} />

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
