using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TradingJournal.API.Data;
using TradingJournal.API.Models;

namespace TradingJournal.API.Controllers;

[ApiController]
[Route("api/stats")]
public class StatsController(AppDbContext db) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<ActionResult<StatsSummaryDto>> Summary([FromQuery] TradeFilterQuery filter)
    {
        var trades = await TradesController.ApplyFilter(db.Trades.AsQueryable(), filter).ToListAsync();
        var closed = trades.Where(t => t.ExitPrice != null).ToList();
        var wins = closed.Where(t => t.PnL is > 0).ToList();
        var losses = closed.Where(t => t.PnL is < 0).ToList();
        var withR = trades.Where(t => t.RMultiple != null).ToList();

        var winsSum = wins.Sum(t => t.PnL ?? 0);
        var lossesSumAbs = Math.Abs(losses.Sum(t => t.PnL ?? 0));

        var best = trades.Where(t => t.PnL != null).OrderByDescending(t => t.PnL).FirstOrDefault();
        var worst = trades.Where(t => t.PnL != null).OrderBy(t => t.PnL).FirstOrDefault();

        return new StatsSummaryDto
        {
            TotalTrades = trades.Count,
            WinRate = closed.Count > 0 ? (double)wins.Count / closed.Count * 100 : 0,
            TotalPnl = trades.Sum(t => t.PnL ?? 0),
            AvgWin = wins.Count > 0 ? winsSum / wins.Count : 0,
            AvgLoss = losses.Count > 0 ? losses.Sum(t => t.PnL ?? 0) / losses.Count : 0,
            AvgRMultiple = withR.Count > 0 ? (double)(withR.Sum(t => t.RMultiple ?? 0) / withR.Count) : 0,
            BestTrade = best is null ? null : TradeResponse.FromEntity(best),
            WorstTrade = worst is null ? null : TradeResponse.FromEntity(worst),
            ProfitFactor = lossesSumAbs > 0 ? (double)(winsSum / lossesSumAbs) : null,
        };
    }

    [HttpGet("equity-curve")]
    public async Task<ActionResult<List<EquityPointDto>>> EquityCurve([FromQuery] TradeFilterQuery filter)
    {
        var trades = await TradesController.ApplyFilter(db.Trades.AsQueryable(), filter)
            .Where(t => t.PnL != null)
            .OrderBy(t => t.TradeDate)
            .ToListAsync();

        var points = new List<EquityPointDto>();
        decimal running = 0;
        foreach (var t in trades)
        {
            running += t.PnL ?? 0;
            points.Add(new EquityPointDto { Date = t.TradeDate, CumulativePnl = running });
        }
        return points;
    }

    [HttpGet("by-strategy")]
    public async Task<ActionResult<List<StrategyStatDto>>> ByStrategy([FromQuery] TradeFilterQuery filter)
    {
        var trades = await TradesController.ApplyFilter(db.Trades.AsQueryable(), filter).ToListAsync();

        // Gruplama harf duyarli olursa "Breakout" ve "breakout" iki ayri bar oluyor,
        // ama filtre (LIKE) ikisini tek grup gibi dondurup her iki barin da rakamiyla
        // uyusmayan bir liste gosteriyordu. Gruplama da harf duyarsiz olmali.
        // Etiket olarak grubun ilk gorulen yazimi kullaniliyor.
        var groups = trades
            .GroupBy(
                t => string.IsNullOrWhiteSpace(t.Strategy) ? TradeConstants.UntaggedStrategy : t.Strategy,
                StringComparer.OrdinalIgnoreCase)
            .Select(g =>
            {
                var closed = g.Where(t => t.ExitPrice != null).ToList();
                var wins = closed.Count(t => t.PnL is > 0);
                var withR = g.Where(t => t.RMultiple != null).ToList();
                return new StrategyStatDto
                {
                    Strategy = g.Key!,
                    Trades = g.Count(),
                    WinRate = closed.Count > 0 ? (double)wins / closed.Count * 100 : 0,
                    TotalPnl = g.Sum(t => t.PnL ?? 0),
                    AvgRMultiple = withR.Count > 0 ? (double)(withR.Sum(t => t.RMultiple ?? 0) / withR.Count) : 0,
                };
            })
            .OrderByDescending(s => s.TotalPnl)
            .ToList();

        return groups;
    }

    [HttpGet("by-direction")]
    public async Task<ActionResult<DirectionStatsResponse>> ByDirection([FromQuery] TradeFilterQuery filter)
    {
        var trades = await TradesController.ApplyFilter(db.Trades.AsQueryable(), filter).ToListAsync();

        DirectionStatDto Build(TradeDirection dir)
        {
            var subset = trades.Where(t => t.Direction == dir).ToList();
            var closed = subset.Where(t => t.ExitPrice != null).ToList();
            var wins = closed.Count(t => t.PnL is > 0);
            return new DirectionStatDto
            {
                Trades = subset.Count,
                WinRate = closed.Count > 0 ? (double)wins / closed.Count * 100 : 0,
                TotalPnl = subset.Sum(t => t.PnL ?? 0),
            };
        }

        return new DirectionStatsResponse
        {
            Long = Build(TradeDirection.Long),
            Short = Build(TradeDirection.Short),
        };
    }

    [HttpGet("monthly")]
    public async Task<ActionResult<List<MonthlyStatDto>>> Monthly([FromQuery] TradeFilterQuery filter)
    {
        var trades = await TradesController.ApplyFilter(db.Trades.AsQueryable(), filter).ToListAsync();

        var groups = trades
            .GroupBy(t => new { t.TradeDate.Year, t.TradeDate.Month })
            .Select(g =>
            {
                var closed = g.Where(t => t.ExitPrice != null).ToList();
                var wins = closed.Count(t => t.PnL is > 0);
                return new MonthlyStatDto
                {
                    Month = $"{g.Key.Year:D4}-{g.Key.Month:D2}",
                    Trades = g.Count(),
                    WinRate = closed.Count > 0 ? (double)wins / closed.Count * 100 : 0,
                    TotalPnl = g.Sum(t => t.PnL ?? 0),
                };
            })
            .OrderBy(m => m.Month)
            .ToList();

        return groups;
    }
}
