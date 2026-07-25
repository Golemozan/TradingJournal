namespace TradingJournal.API.Services;

public static class AppPaths
{
    public static string DataDir => Directory.Exists("/var/data") ? "/var/data" : AppContext.BaseDirectory;

    public static string DbPath => Path.Combine(DataDir, "tradingjournal.db");

    public static string UploadsRoot => Path.Combine(DataDir, "App_Data", "uploads");

    public static string TradeUploadDir(Guid tradeId) => Path.Combine(UploadsRoot, tradeId.ToString());
}
