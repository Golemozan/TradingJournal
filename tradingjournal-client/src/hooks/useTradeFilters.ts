import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { Outcome, TradeDirection, TradeFilters } from "../types";

const KEYS: (keyof TradeFilters)[] = ["symbol", "direction", "strategy", "from", "to", "outcome", "search"];

export function useTradeFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<TradeFilters>(() => {
    const result: TradeFilters = {};
    for (const key of KEYS) {
      const value = searchParams.get(key);
      if (value) (result as Record<string, string>)[key] = value;
    }
    return result;
  }, [searchParams]);

  const setFilter = useCallback(
    (key: keyof TradeFilters, value: string | undefined) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearFilters = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);

  return {
    filters,
    setSymbol: (v: string) => setFilter("symbol", v || undefined),
    setDirection: (v: TradeDirection | undefined) => setFilter("direction", v),
    setStrategy: (v: string | undefined) => setFilter("strategy", v),
    setFrom: (v: string | undefined) => setFilter("from", v),
    setTo: (v: string | undefined) => setFilter("to", v),
    setOutcome: (v: Outcome | undefined) => setFilter("outcome", v),
    setSearch: (v: string) => setFilter("search", v || undefined),
    clearFilters,
    hasActiveFilters: KEYS.some((k) => !!filters[k]),
  };
}
