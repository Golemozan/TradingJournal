namespace TradingJournal.API.Models;

public static class TradeConstants
{
    /// <summary>
    /// Stratejisi olmayan trade'lerin istatistiklerde gorundugu etiket.
    ///
    /// Bu deger arayuzde strateji listesine dusuyor ve oradan filtre olarak geri
    /// geliyor, yani sadece bir gosterim metni degil -- ayni zamanda bir sorgu
    /// degeri. Gruplama ile filtreleme ayni sabiti kullanmazsa kullanici grafikte
    /// gordugu grubu tiklayip bos liste ile karsilasiyor.
    /// </summary>
    public const string UntaggedStrategy = "(etiketsiz)";
}
