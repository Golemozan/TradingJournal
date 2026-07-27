using System.ComponentModel.DataAnnotations;

namespace TradingJournal.API.Models;

// Dogrulama sadece formda vardi; API'ye dogrudan giden bos baslikli ya da
// sifir pozisyon buyuklugu olan bir kayit sessizce kabul ediliyor, sonra
// istatistikleri (win rate, R-multiple) bozuyordu.
public class TradeUpsertRequest : IValidatableObject
{
    [Required(ErrorMessage = "Başlık zorunlu.")]
    [MaxLength(200)]
    public string Title { get; set; } = "";

    public DateTime TradeDate { get; set; }

    [Required(ErrorMessage = "Sembol zorunlu.")]
    [MaxLength(32)]
    public string Symbol { get; set; } = "";

    [EnumDataType(typeof(TradeDirection), ErrorMessage = "Yön Long ya da Short olmalı.")]
    public TradeDirection Direction { get; set; }

    public decimal EntryPrice { get; set; }
    public decimal? ExitPrice { get; set; }
    public decimal? StopLoss { get; set; }
    public decimal? TakeProfit { get; set; }
    public decimal PositionSize { get; set; }

    // If provided (non-null), treated as a manual override and persisted as-is.
    // If null, the server computes it from price fields.
    public decimal? PnL { get; set; }
    public decimal? RMultiple { get; set; }

    [MaxLength(64)]
    public string? Strategy { get; set; }

    [MaxLength(10_000)]
    public string? Notes { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext _)
    {
        if (EntryPrice <= 0)
            yield return new ValidationResult("Giriş fiyatı 0'dan büyük olmalı.", [nameof(EntryPrice)]);

        if (PositionSize <= 0)
            yield return new ValidationResult("Pozisyon büyüklüğü 0'dan büyük olmalı.", [nameof(PositionSize)]);

        if (ExitPrice is <= 0)
            yield return new ValidationResult("Çıkış fiyatı 0'dan büyük olmalı.", [nameof(ExitPrice)]);

        if (StopLoss is <= 0)
            yield return new ValidationResult("Stop loss 0'dan büyük olmalı.", [nameof(StopLoss)]);

        if (TakeProfit is <= 0)
            yield return new ValidationResult("Take profit 0'dan büyük olmalı.", [nameof(TakeProfit)]);

        if (TradeDate == default)
            yield return new ValidationResult("Tarih zorunlu.", [nameof(TradeDate)]);
    }
}

public class TradeResponse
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

    public bool HasChartImage { get; set; }
    public bool HasPnlImage { get; set; }

    public string Outcome { get; set; } = "open"; // win | loss | breakeven | open

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public static TradeResponse FromEntity(Trade t) => new()
    {
        Id = t.Id,
        Title = t.Title,
        TradeDate = t.TradeDate,
        Symbol = t.Symbol,
        Direction = t.Direction,
        EntryPrice = t.EntryPrice,
        ExitPrice = t.ExitPrice,
        StopLoss = t.StopLoss,
        TakeProfit = t.TakeProfit,
        PositionSize = t.PositionSize,
        PnL = t.PnL,
        RMultiple = t.RMultiple,
        Strategy = t.Strategy,
        Notes = t.Notes,
        HasChartImage = !string.IsNullOrEmpty(t.ChartImagePath),
        HasPnlImage = !string.IsNullOrEmpty(t.PnlImagePath),
        Outcome = Services.TradeCalculationService.ClassifyOutcome(t.PnL, t.ExitPrice),
        CreatedAt = t.CreatedAt,
        UpdatedAt = t.UpdatedAt,
    };
}

public class TradeFilterQuery : IValidatableObject
{
    public static readonly string[] ValidOutcomes = ["win", "loss", "breakeven", "open"];

    public string? Symbol { get; set; }
    public TradeDirection? Direction { get; set; }
    public string? Strategy { get; set; }
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
    public string? Outcome { get; set; } // win | loss | breakeven | open
    public string? Search { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext _)
    {
        // Taninmayan bir outcome degeri filtreyi sessizce devre disi birakip tum
        // kayitlari donduruyordu. Filtreler URL'de tutuldugu icin eski ya da elle
        // duzenlenmis bir link, "filtre aktif" gorunurken filtresiz liste gosteriyordu.
        if (!string.IsNullOrWhiteSpace(Outcome) && !ValidOutcomes.Contains(Outcome))
            yield return new ValidationResult(
                $"Geçersiz sonuç filtresi. Geçerli değerler: {string.Join(", ", ValidOutcomes)}.",
                [nameof(Outcome)]);

        if (From is not null && To is not null && From > To)
            yield return new ValidationResult(
                "Başlangıç tarihi bitiş tarihinden sonra olamaz.",
                [nameof(From), nameof(To)]);
    }
}

public class StatsSummaryDto
{
    public int TotalTrades { get; set; }
    public double WinRate { get; set; }
    public decimal TotalPnl { get; set; }
    public decimal AvgWin { get; set; }
    public decimal AvgLoss { get; set; }
    public double AvgRMultiple { get; set; }
    public TradeResponse? BestTrade { get; set; }
    public TradeResponse? WorstTrade { get; set; }
    public double? ProfitFactor { get; set; }
}

public class EquityPointDto
{
    public DateTime Date { get; set; }
    public decimal CumulativePnl { get; set; }
}

public class StrategyStatDto
{
    public string Strategy { get; set; } = "";
    public int Trades { get; set; }
    public double WinRate { get; set; }
    public decimal TotalPnl { get; set; }
    public double AvgRMultiple { get; set; }
}

public class DirectionStatDto
{
    public int Trades { get; set; }
    public double WinRate { get; set; }
    public decimal TotalPnl { get; set; }
}

public class DirectionStatsResponse
{
    public DirectionStatDto Long { get; set; } = new();
    public DirectionStatDto Short { get; set; } = new();
}

public class MonthlyStatDto
{
    public string Month { get; set; } = ""; // "2026-07"
    public int Trades { get; set; }
    public double WinRate { get; set; }
    public decimal TotalPnl { get; set; }
}
