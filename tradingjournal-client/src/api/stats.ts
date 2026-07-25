import { api } from "./axios";
import type {
  DirectionStats,
  EquityPoint,
  MonthlyStat,
  StatsSummary,
  StrategyStat,
  TradeFilters,
} from "../types";

function buildParams(filters: TradeFilters) {
  const params: Record<string, string> = {};
  if (filters.symbol) params.symbol = filters.symbol;
  if (filters.direction) params.direction = filters.direction;
  if (filters.strategy) params.strategy = filters.strategy;
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;
  if (filters.outcome) params.outcome = filters.outcome;
  if (filters.search) params.search = filters.search;
  return params;
}

export const statsApi = {
  summary: (filters: TradeFilters = {}) =>
    api.get<StatsSummary>("/stats/summary", { params: buildParams(filters) }).then((r) => r.data),

  equityCurve: (filters: TradeFilters = {}) =>
    api.get<EquityPoint[]>("/stats/equity-curve", { params: buildParams(filters) }).then((r) => r.data),

  byStrategy: (filters: TradeFilters = {}) =>
    api.get<StrategyStat[]>("/stats/by-strategy", { params: buildParams(filters) }).then((r) => r.data),

  byDirection: (filters: TradeFilters = {}) =>
    api.get<DirectionStats>("/stats/by-direction", { params: buildParams(filters) }).then((r) => r.data),

  monthly: (filters: TradeFilters = {}) =>
    api.get<MonthlyStat[]>("/stats/monthly", { params: buildParams(filters) }).then((r) => r.data),
};
