using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using TradingJournal.API.Data;
using TradingJournal.API.Services;

var builder = WebApplication.CreateBuilder(args);

const string CorsPolicy = "AllowAll";

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite($"Data Source={AppPaths.DbPath}"));

// No auth on this API (single local user, not internet-exposed), so CORS is
// wide open regardless of environment rather than gated on IsDevelopment().
builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicy, policy =>
    {
        policy.AllowAnyHeader().AllowAnyMethod().SetIsOriginAllowed(_ => true);
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

Directory.CreateDirectory(AppPaths.UploadsRoot);

using (var scope = app.Services.CreateScope())
{
    try
    {
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Database.EnsureCreated();
        db.Database.ExecuteSqlRaw("""
            CREATE TABLE IF NOT EXISTS "Trades" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_Trades" PRIMARY KEY,
                "Title" TEXT NOT NULL,
                "TradeDate" TEXT NOT NULL,
                "Symbol" TEXT NOT NULL,
                "Direction" INTEGER NOT NULL,
                "EntryPrice" TEXT NOT NULL,
                "ExitPrice" TEXT NULL,
                "StopLoss" TEXT NULL,
                "TakeProfit" TEXT NULL,
                "PositionSize" TEXT NOT NULL,
                "PnL" TEXT NULL,
                "RMultiple" TEXT NULL,
                "Strategy" TEXT NULL,
                "Notes" TEXT NULL,
                "ChartImagePath" TEXT NULL,
                "PnlImagePath" TEXT NULL,
                "CreatedAt" TEXT NOT NULL,
                "UpdatedAt" TEXT NOT NULL
            );
            """);
    }
    catch (Exception ex)
    {
        app.Logger.LogError(ex, "DB init failed.");
    }
}

app.Logger.LogInformation(
    "TradingJournal açılıyor · Veritabanı: {Db} · Uploads: {Uploads} · Saat dilimi: {Tz}",
    AppPaths.DbPath, AppPaths.UploadsRoot, TimeZoneInfo.Local.Id);

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors(CorsPolicy);
app.UseAuthorization();
app.MapControllers();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

var port = Environment.GetEnvironmentVariable("PORT") ?? "5000";

// Bu API'de auth yok. 0.0.0.0'a baglanirsa ayni yerel agdaki herkes trade'leri
// okuyabilir ve silebilirdi, o yuzden varsayilan yalnizca bu makine.
// Buluta ya da telefondan erisime acilacaksa HOST=0.0.0.0 verilir -- ama o adimda
// once auth eklenmeli, bu degisken tek basina guvenlik saglamaz.
var host = Environment.GetEnvironmentVariable("HOST") ?? "127.0.0.1";
app.Run($"http://{host}:{port}");
