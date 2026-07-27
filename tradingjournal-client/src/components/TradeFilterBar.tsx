import { Search, X } from "lucide-react";
import { Input, Segmented } from "./ui";
import { useByStrategy } from "../hooks/useStats";
import type { Outcome, TradeDirection } from "../types";

const directionOptions: { value: TradeDirection | "all"; label: string }[] = [
  { value: "all", label: "Tümü" },
  { value: "Long", label: "Long" },
  { value: "Short", label: "Short" },
];

// Basabas trade'ler tabloda "Başabaş" olarak gosteriliyor ve win rate paydasina
// giriyor; filtrede secenek olmayinca gorulen ama ayiklanamayan bir kategoriydi.
const outcomeOptions: { value: Outcome | "all"; label: string }[] = [
  { value: "all", label: "Tümü" },
  { value: "win", label: "Kazanç" },
  { value: "loss", label: "Kayıp" },
  { value: "breakeven", label: "Başabaş" },
  { value: "open", label: "Açık" },
];

export default function TradeFilterBar({
  symbol,
  onSymbol,
  direction,
  onDirection,
  strategy,
  onStrategy,
  outcome,
  onOutcome,
  from,
  onFrom,
  to,
  onTo,
  hasActiveFilters,
  onClear,
}: {
  symbol: string;
  onSymbol: (v: string) => void;
  direction: TradeDirection | undefined;
  onDirection: (v: TradeDirection | undefined) => void;
  strategy: string | undefined;
  onStrategy: (v: string | undefined) => void;
  outcome: Outcome | undefined;
  onOutcome: (v: Outcome | undefined) => void;
  from: string | undefined;
  onFrom: (v: string | undefined) => void;
  to: string | undefined;
  onTo: (v: string | undefined) => void;
  hasActiveFilters: boolean;
  onClear: () => void;
}) {
  const { data: strategies } = useByStrategy();

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div className="w-40">
        <Input
          label="Sembol"
          value={symbol}
          onChange={(e) => onSymbol(e.target.value)}
          placeholder="BTCUSDT"
        />
      </div>

      <div>
        <span className="mb-1.5 block text-sm text-neutral-400">Yön</span>
        <Segmented
          size="sm"
          value={direction ?? "all"}
          onChange={(v) => onDirection(v === "all" ? undefined : v)}
          options={directionOptions}
        />
      </div>

      <div>
        <span className="mb-1.5 block text-sm text-neutral-400">Sonuç</span>
        <Segmented
          size="sm"
          value={outcome ?? "all"}
          onChange={(v) => onOutcome(v === "all" ? undefined : v)}
          options={outcomeOptions}
        />
      </div>

      <div className="w-40">
        <label className="flex w-full flex-col gap-1.5 text-sm">
          <span className="text-neutral-400">Strateji</span>
          <select
            value={strategy ?? ""}
            onChange={(e) => onStrategy(e.target.value || undefined)}
            className="w-full rounded-xl border border-white/[0.07] bg-black/25 px-3 py-2.5 text-sm text-neutral-100 outline-none transition-colors focus:border-accent/50"
          >
            <option value="">Tümü</option>
            {strategies?.map((s) => (
              <option key={s.strategy} value={s.strategy}>
                {s.strategy}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="w-36">
        <Input label="Başlangıç" type="date" value={from ?? ""} onChange={(e) => onFrom(e.target.value || undefined)} />
      </div>
      <div className="w-36">
        <Input label="Bitiş" type="date" value={to ?? ""} onChange={(e) => onTo(e.target.value || undefined)} />
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1 rounded-xl px-3 py-2.5 text-sm text-neutral-400 transition-colors hover:bg-white/[0.06] hover:text-neutral-100"
        >
          <X size={14} /> Filtreleri temizle
        </button>
      )}

      <div className="ml-auto flex items-center gap-1.5 text-xs text-neutral-500">
        <Search size={14} />
        Satıra tıkla, düzenle
      </div>
    </div>
  );
}
