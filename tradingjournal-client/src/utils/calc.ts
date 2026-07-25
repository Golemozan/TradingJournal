import type { TradeDirection } from "../types";

export function computePnl(
  direction: TradeDirection,
  entry: number,
  exit: number | null,
  size: number
): number | null {
  if (exit === null || Number.isNaN(exit)) return null;
  return direction === "Long" ? (exit - entry) * size : (entry - exit) * size;
}

export function computeRMultiple(
  direction: TradeDirection,
  entry: number,
  stop: number | null,
  pnl: number | null,
  size: number
): number | null {
  if (stop === null || Number.isNaN(stop) || pnl === null) return null;
  const riskPerUnit = direction === "Long" ? entry - stop : stop - entry;
  if (riskPerUnit <= 0) return null;
  const riskTotal = riskPerUnit * size;
  if (riskTotal === 0) return null;
  return pnl / riskTotal;
}
