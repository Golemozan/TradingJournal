# Trading Journal

Kişisel, tek kullanıcılı trade günlüğü. .NET 8 + React 19 + SQLite (FitTrack ile aynı mimari pattern).

## Çalıştırma (yerel geliştirme)

İki ayrı terminal gerekiyor — auth yok, tek kullanıcı için tasarlandı, internete açık değil.

**Backend** (port 5000):
```
cd TradingJournal.API
dotnet run
```

**Frontend** (port 5173):
```
cd tradingjournal-client
npm install   # ilk seferde
npm run dev
```

Tarayıcıda `http://localhost:5173` aç.

## Veri

- SQLite: `TradingJournal.API/bin/Debug/net8.0/tradingjournal.db` (dev'de)
- Görseller: `TradingJournal.API/bin/Debug/net8.0/App_Data/uploads/{tradeId}/`

`dotnet publish` yapılırsa aynı mantık publish klasörünün yanına kurulur (FitTrack'teki `dbPath`/`AppPaths` mantığıyla birebir aynı — bkz. `Services/AppPaths.cs`).

## Özellikler

- Trade CRUD: başlık, tarih, sembol, yön (long/short), entry/exit/stop/tp, pozisyon büyüklüğü, PnL ve R-multiple (otomatik hesap + manuel override), strateji etiketi, not.
- Her trade'e 2 görsel: grafik ekran görüntüsü + PnL ekran görüntüsü (drag&drop, 8MB limit, png/jpeg/webp).
- Dashboard: win rate, toplam PnL, equity curve, long/short dağılımı, strateji bazlı PnL, aylık özet, en iyi/en kötü trade.
- Filtreleme: sembol, yön, strateji, tarih aralığı, kazanç/kayıp/açık durumu.

## Güvenlik notu

Bu API'de **auth yok**. Bu yüzden varsayılan olarak yalnızca `127.0.0.1`'e bağlanır —
sadece uygulamayı çalıştıran makineden erişilebilir.

`HOST` ve `PORT` ortam değişkenleriyle değiştirilebilir:

```
HOST=0.0.0.0 PORT=8080 dotnet run
```

Ama `HOST=0.0.0.0` vermek, aynı ağdaki herkesin trade kayıtlarını okuyup silebilmesi
demektir. Bunu yapmadan önce auth eklenmeli.

## Kapsam dışı (bilinçli olarak)

- Auth/API-key middleware yok — tek kullanıcı, yerel kullanım için tasarlandı.
- Deploy/Docker/Railway hazırlığı henüz yapılmadı — ayrı bir adım olarak planlanıyor.
