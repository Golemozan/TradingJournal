export type TradeDirection = "Long" | "Short";
export type Outcome = "win" | "loss" | "breakeven" | "open";

export interface Trade {
  id: string;
  title: string;
  tradeDate: string;
  symbol: string;
  direction: TradeDirection;

  entryPrice: number;
  exitPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  positionSize: number;

  pnL: number | null;
  rMultiple: number | null;

  strategy: string | null;
  notes: string | null;

  hasChartImage: boolean;
  hasPnlImage: boolean;

  outcome: Outcome;

  createdAt: string;
  updatedAt: string;
}

export interface TradeUpsertPayload {
  title: string;
  tradeDate: string;
  symbol: string;
  direction: TradeDirection;

  entryPrice: number;
  exitPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  positionSize: number;

  pnL: number | null;
  rMultiple: number | null;

  strategy: string | null;
  notes: string | null;
}

export interface TradeFilters {
  symbol?: string;
  direction?: TradeDirection;
  strategy?: string;
  from?: string;
  to?: string;
  outcome?: Outcome;
  search?: string;
}

export interface StatsSummary {
  totalTrades: number;
  winRate: number;
  totalPnl: number;
  avgWin: number;
  avgLoss: number;
  avgRMultiple: number;
  bestTrade: Trade | null;
  worstTrade: Trade | null;
  profitFactor: number | null;
}

export interface EquityPoint {
  date: string;
  cumulativePnl: number;
}

export interface StrategyStat {
  strategy: string;
  trades: number;
  winRate: number;
  totalPnl: number;
  avgRMultiple: number;
}

export interface DirectionStat {
  trades: number;
  winRate: number;
  totalPnl: number;
}

export interface DirectionStats {
  long: DirectionStat;
  short: DirectionStat;
}

export interface MonthlyStat {
  month: string;
  trades: number;
  winRate: number;
  totalPnl: number;
}

export type AttachmentSlot = "chart" | "pnl";
