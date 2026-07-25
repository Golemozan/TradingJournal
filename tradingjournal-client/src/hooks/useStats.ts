import { useQuery } from "@tanstack/react-query";
import { statsApi } from "../api/stats";
import type { TradeFilters } from "../types";

export function useSummary(filters: TradeFilters = {}) {
  return useQuery({ queryKey: ["stats", "summary", filters], queryFn: () => statsApi.summary(filters) });
}

export function useEquityCurve(filters: TradeFilters = {}) {
  return useQuery({
    queryKey: ["stats", "equity-curve", filters],
    queryFn: () => statsApi.equityCurve(filters),
  });
}

export function useByStrategy(filters: TradeFilters = {}) {
  return useQuery({
    queryKey: ["stats", "by-strategy", filters],
    queryFn: () => statsApi.byStrategy(filters),
  });
}

export function useByDirection(filters: TradeFilters = {}) {
  return useQuery({
    queryKey: ["stats", "by-direction", filters],
    queryFn: () => statsApi.byDirection(filters),
  });
}

export function useMonthly(filters: TradeFilters = {}) {
  return useQuery({ queryKey: ["stats", "monthly", filters], queryFn: () => statsApi.monthly(filters) });
}
