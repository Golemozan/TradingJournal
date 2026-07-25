using TradingJournal.API.Models;

namespace TradingJournal.API.Services;

public static class TradeCalculationService
{
    public static decimal? ComputePnl(TradeDirection direction, decimal entry, decimal? exit, decimal size)
    {
        if (exit is null) return null;
        return direction == TradeDirection.Long
            ? (exit.Value - entry) * size
            : (entry - exit.Value) * size;
    }

    public static decimal? ComputeRMultiple(TradeDirection direction, decimal entry, decimal? stop, decimal? pnl, decimal size)
    {
        if (stop is null || pnl is null) return null;

        var riskPerUnit = direction == TradeDirection.Long
            ? entry - stop.Value
            : stop.Value - entry;

        if (riskPerUnit <= 0) return null;

        var riskTotal = riskPerUnit * size;
        if (riskTotal == 0) return null;

        return pnl.Value / riskTotal;
    }

    public static string ClassifyOutcome(decimal? pnl, decimal? exitPrice)
    {
        if (exitPrice is null) return "open";
        if (pnl is null or 0) return "breakeven";
        return pnl.Value > 0 ? "win" : "loss";
    }

    public static void ApplyCalculations(Trade trade, bool pnlProvided, bool rMultipleProvided)
    {
        if (!pnlProvided)
        {
            trade.PnL = ComputePnl(trade.Direction, trade.EntryPrice, trade.ExitPrice, trade.PositionSize);
        }

        if (!rMultipleProvided)
        {
            trade.RMultiple = ComputeRMultiple(trade.Direction, trade.EntryPrice, trade.StopLoss, trade.PnL, trade.PositionSize);
        }
    }
}
