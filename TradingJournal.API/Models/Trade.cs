namespace TradingJournal.API.Models;

public enum TradeDirection
{
    Long,
    Short
}

public class Trade
{
    public Guid Id { get; set; }
    public string Title { get; set; } = "";
    public DateTime TradeDate { get; set; }
    public string Symbol { get; set; } = "";
    public TradeDirection Direction { get; set; }

    public decimal EntryPrice { get; set; }
    public decimal? ExitPrice { get; set; }
    public decimal? StopLoss { get; set; }
    public decimal? TakeProfit { get; set; }
    public decimal PositionSize { get; set; }

    public decimal? PnL { get; set; }
    public decimal? RMultiple { get; set; }

    public string? Strategy { get; set; }
    public string? Notes { get; set; }

    public string? ChartImagePath { get; set; }
    public string? PnlImagePath { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
