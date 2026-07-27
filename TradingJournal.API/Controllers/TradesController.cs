using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TradingJournal.API.Data;
using TradingJournal.API.Models;
using TradingJournal.API.Services;

namespace TradingJournal.API.Controllers;

[ApiController]
[Route("api/trades")]
public class TradesController(AppDbContext db) : ControllerBase
{
    private static readonly Dictionary<string, string> AllowedContentTypes = new()
    {
        ["image/png"] = ".png",
        ["image/jpeg"] = ".jpg",
        ["image/webp"] = ".webp",
    };

    private const long MaxUploadBytes = 8 * 1024 * 1024;

    [HttpGet]
    public async Task<ActionResult<List<TradeResponse>>> List([FromQuery] TradeFilterQuery filter)
    {
        var query = ApplyFilter(db.Trades.AsQueryable(), filter);
        var trades = await query.OrderByDescending(t => t.TradeDate).ThenByDescending(t => t.CreatedAt).ToListAsync();
        return trades.Select(TradeResponse.FromEntity).ToList();
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TradeResponse>> Get(Guid id)
    {
        var trade = await db.Trades.FindAsync(id);
        if (trade is null) return NotFound();
        return TradeResponse.FromEntity(trade);
    }

    [HttpPost]
    public async Task<ActionResult<TradeResponse>> Create(TradeUpsertRequest request)
    {
        var now = DateTime.UtcNow;
        var trade = new Trade
        {
            Id = Guid.NewGuid(),
            CreatedAt = now,
            UpdatedAt = now,
        };
        MapRequest(trade, request);
        db.Trades.Add(trade);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = trade.Id }, TradeResponse.FromEntity(trade));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<TradeResponse>> Update(Guid id, TradeUpsertRequest request)
    {
        var trade = await db.Trades.FindAsync(id);
        if (trade is null) return NotFound();

        MapRequest(trade, request);
        trade.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return TradeResponse.FromEntity(trade);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var trade = await db.Trades.FindAsync(id);
        if (trade is null) return NotFound();

        db.Trades.Remove(trade);
        await db.SaveChangesAsync();

        try
        {
            var dir = AppPaths.TradeUploadDir(id);
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
        catch
        {
            // best-effort cleanup; missing/locked folder shouldn't fail the delete
        }

        return NoContent();
    }

    [HttpPost("{id:guid}/attachments/{slot}")]
    public async Task<IActionResult> UploadAttachment(Guid id, string slot, IFormFile file)
    {
        if (!IsValidSlot(slot)) return BadRequest(new { error = "slot must be 'chart' or 'pnl'" });

        var trade = await db.Trades.FindAsync(id);
        if (trade is null) return NotFound();

        if (file is null || file.Length == 0) return BadRequest(new { error = "file is required" });
        if (file.Length > MaxUploadBytes) return BadRequest(new { error = "file exceeds 8MB limit" });
        if (!AllowedContentTypes.TryGetValue(file.ContentType, out var ext))
            return BadRequest(new { error = "only png, jpeg, webp images are allowed" });

        var dir = AppPaths.TradeUploadDir(id);
        Directory.CreateDirectory(dir);

        RemoveExistingSlotFiles(dir, slot);

        var relativePath = $"{id}/{slot}{ext}";
        var absolutePath = Path.Combine(AppPaths.UploadsRoot, relativePath);

        await using (var stream = System.IO.File.Create(absolutePath))
        {
            await file.CopyToAsync(stream);
        }

        if (slot == "chart") trade.ChartImagePath = relativePath;
        else trade.PnlImagePath = relativePath;

        trade.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        return Ok(TradeResponse.FromEntity(trade));
    }

    [HttpGet("{id:guid}/attachments/{slot}")]
    public async Task<IActionResult> GetAttachment(Guid id, string slot)
    {
        if (!IsValidSlot(slot)) return BadRequest(new { error = "slot must be 'chart' or 'pnl'" });

        var trade = await db.Trades.FindAsync(id);
        if (trade is null) return NotFound();

        var relativePath = slot == "chart" ? trade.ChartImagePath : trade.PnlImagePath;
        if (string.IsNullOrEmpty(relativePath)) return NotFound();

        var absolutePath = Path.Combine(AppPaths.UploadsRoot, relativePath);
        if (!System.IO.File.Exists(absolutePath)) return NotFound();

        var contentType = Path.GetExtension(absolutePath).ToLowerInvariant() switch
        {
            ".png" => "image/png",
            ".jpg" or ".jpeg" => "image/jpeg",
            ".webp" => "image/webp",
            _ => "application/octet-stream",
        };

        var bytes = await System.IO.File.ReadAllBytesAsync(absolutePath);
        return File(bytes, contentType);
    }

    [HttpDelete("{id:guid}/attachments/{slot}")]
    public async Task<IActionResult> DeleteAttachment(Guid id, string slot)
    {
        if (!IsValidSlot(slot)) return BadRequest(new { error = "slot must be 'chart' or 'pnl'" });

        var trade = await db.Trades.FindAsync(id);
        if (trade is null) return NotFound();

        var dir = AppPaths.TradeUploadDir(id);
        RemoveExistingSlotFiles(dir, slot);

        if (slot == "chart") trade.ChartImagePath = null;
        else trade.PnlImagePath = null;

        trade.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        return NoContent();
    }

    private static bool IsValidSlot(string slot) => slot is "chart" or "pnl";

    private static void RemoveExistingSlotFiles(string dir, string slot)
    {
        if (!Directory.Exists(dir)) return;
        foreach (var existing in Directory.EnumerateFiles(dir, $"{slot}.*"))
        {
            try { System.IO.File.Delete(existing); } catch { /* ignore */ }
        }
    }

    private static void MapRequest(Trade trade, TradeUpsertRequest request)
    {
        trade.Title = request.Title;
        trade.TradeDate = request.TradeDate;
        trade.Symbol = request.Symbol;
        trade.Direction = request.Direction;
        trade.EntryPrice = request.EntryPrice;
        trade.ExitPrice = request.ExitPrice;
        trade.StopLoss = request.StopLoss;
        trade.TakeProfit = request.TakeProfit;
        trade.PositionSize = request.PositionSize;
        trade.Strategy = request.Strategy;
        trade.Notes = request.Notes;

        trade.PnL = request.PnL;
        trade.RMultiple = request.RMultiple;

        TradeCalculationService.ApplyCalculations(
            trade,
            pnlProvided: request.PnL is not null,
            rMultipleProvided: request.RMultiple is not null);
    }

    // string.Contains, SQLite'ta instr()'e cevrilir ve buyuk/kucuk harf duyarlidir.
    // Semboller kayitta uppercase'e cevrildigi icin "btc" yazan hicbir sey bulamiyordu.
    // LIKE ise SQLite'ta ASCII icin harf duyarsiz — arama alanlari onu kullansin.
    private static string LikeContains(string term) => $"%{EscapeLike(term)}%";

    private static string EscapeLike(string term) =>
        term.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");

    public static IQueryable<Trade> ApplyFilter(IQueryable<Trade> query, TradeFilterQuery filter)
    {
        if (!string.IsNullOrWhiteSpace(filter.Symbol))
        {
            var pattern = LikeContains(filter.Symbol);
            query = query.Where(t => EF.Functions.Like(t.Symbol, pattern, "\\"));
        }

        if (filter.Direction is not null)
            query = query.Where(t => t.Direction == filter.Direction);

        if (!string.IsNullOrWhiteSpace(filter.Strategy))
        {
            if (string.Equals(filter.Strategy, TradeConstants.UntaggedStrategy, StringComparison.OrdinalIgnoreCase))
            {
                // Istatistiklerdeki "(etiketsiz)" grubu arayuzde secilebilir bir filtre
                // olarak gorunuyor, ama hicbir kayitta Strategy alani birebir bu metin
                // degil -- filtre her zaman bos liste donuyordu.
                query = query.Where(t => t.Strategy == null || t.Strategy.Trim() == "");
            }
            else
            {
                // Strateji etiketi serbest metin; "Breakout" ile "breakout" ayni etiket.
                var pattern = EscapeLike(filter.Strategy);
                query = query.Where(t => t.Strategy != null && EF.Functions.Like(t.Strategy, pattern, "\\"));
            }
        }

        if (filter.From is not null)
            query = query.Where(t => t.TradeDate >= filter.From.Value);

        if (filter.To is not null)
            query = query.Where(t => t.TradeDate <= filter.To.Value);

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var pattern = LikeContains(filter.Search);
            query = query.Where(t =>
                EF.Functions.Like(t.Title, pattern, "\\") ||
                EF.Functions.Like(t.Symbol, pattern, "\\") ||
                (t.Notes != null && EF.Functions.Like(t.Notes, pattern, "\\")));
        }

        query = filter.Outcome switch
        {
            "win" => query.Where(t => t.ExitPrice != null && t.PnL != null && t.PnL > 0),
            "loss" => query.Where(t => t.ExitPrice != null && t.PnL != null && t.PnL < 0),
            "breakeven" => query.Where(t => t.ExitPrice != null && (t.PnL == null || t.PnL == 0)),
            "open" => query.Where(t => t.ExitPrice == null),
            _ => query,
        };

        return query;
    }
}
