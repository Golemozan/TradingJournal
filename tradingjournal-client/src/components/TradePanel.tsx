import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Save, Trash2 } from "lucide-react";
import Overlay from "./Overlay";
import ImageDropzone from "./ImageDropzone";
import { Button, Chip, Input, Segmented, Textarea, formatMoney, formatR, pnlColorClass } from "./ui";
import { useCreateTrade, useDeleteTrade, useUpdateTrade } from "../hooks/useTrades";
import { useDeleteAttachment, useUploadAttachment } from "../hooks/useAttachments";
import { useToast } from "../hooks/useToast";
import { tradesApi } from "../api/trades";
import { describeApiError } from "../api/axios";
import { computePnl, computeRMultiple } from "../utils/calc";
import type { Trade, TradeDirection } from "../types";

// toISOString() UTC verir; TR'de gece yarisi ile 03:00 arasinda form bir onceki
// gunu acardi. Tarih alani her zaman kullanicinin takvim gunu olmali.
const todayIso = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

interface FormState {
  title: string;
  tradeDate: string;
  symbol: string;
  direction: TradeDirection;
  entryPrice: string;
  exitPrice: string;
  stopLoss: string;
  takeProfit: string;
  positionSize: string;
  strategy: string;
  notes: string;
}

// Sabit degil fonksiyon: modul seviyesinde bir kez hesaplanirsa sekme gece
// yarisini gecince "yeni trade" formu dunun tarihiyle aciliyor ve alan dolu
// gorundugu icin fark edilmeden kaydediliyor.
const emptyForm = (): FormState => ({
  title: "",
  tradeDate: todayIso(),
  symbol: "",
  direction: "Long",
  entryPrice: "",
  exitPrice: "",
  stopLoss: "",
  takeProfit: "",
  positionSize: "1",
  strategy: "",
  notes: "",
});

function toFormState(trade: Trade): FormState {
  return {
    title: trade.title,
    tradeDate: trade.tradeDate.slice(0, 10),
    symbol: trade.symbol,
    direction: trade.direction,
    entryPrice: String(trade.entryPrice),
    exitPrice: trade.exitPrice !== null ? String(trade.exitPrice) : "",
    stopLoss: trade.stopLoss !== null ? String(trade.stopLoss) : "",
    takeProfit: trade.takeProfit !== null ? String(trade.takeProfit) : "",
    positionSize: String(trade.positionSize),
    strategy: trade.strategy ?? "",
    notes: trade.notes ?? "",
  };
}

const num = (v: string): number | null => (v.trim() === "" ? null : Number(v));

/**
 * Manuel PnL "override edildi mi" bilgisi veritabaninda tutulmuyor — kayitli PnL
 * ile fiyat alanlarindan hesaplanan PnL'i karsilastirip geri turetiyoruz.
 * Ikisi esitse zaten override etmenin bir anlami olmadigi icin bu ayrim guvenli.
 * Bu geri yukleme olmadan, manuel PnL'li bir trade acilip kaydedildiginde
 * girilen deger sessizce otomatik hesapla eziliyordu.
 */
function detectPnlOverride(trade: Trade): string | null {
  if (trade.pnL === null) return null;
  const auto = computePnl(trade.direction, trade.entryPrice, trade.exitPrice, trade.positionSize);
  if (auto !== null && Math.abs(auto - trade.pnL) < 1e-9) return null;
  return String(trade.pnL);
}

export default function TradePanel({
  trade,
  open,
  onClose,
}: {
  trade: Trade | null;
  open: boolean;
  onClose: () => void;
}) {
  const isEdit = !!trade;
  const [form, setForm] = useState<FormState>(emptyForm);
  const [pnlOverride, setPnlOverride] = useState<string | null>(null);
  const [chartFile, setChartFile] = useState<File | null>(null);
  const [pnlFile, setPnlFile] = useState<File | null>(null);
  const [removeChart, setRemoveChart] = useState(false);
  const [removePnl, setRemovePnl] = useState(false);
  // Set once the trade record itself is created, so a retry after a failed
  // attachment upload updates that record instead of creating a duplicate.
  const [savedTradeId, setSavedTradeId] = useState<string | null>(null);

  const toast = useToast();
  const createTrade = useCreateTrade();
  const updateTrade = useUpdateTrade();
  const deleteTrade = useDeleteTrade();
  const uploadAttachment = useUploadAttachment();
  const deleteAttachment = useDeleteAttachment();

  useEffect(() => {
    if (!open) return;
    setForm(trade ? toFormState(trade) : emptyForm());
    setPnlOverride(trade ? detectPnlOverride(trade) : null);
    setChartFile(null);
    setPnlFile(null);
    setRemoveChart(false);
    setRemovePnl(false);
    setSavedTradeId(null);
  }, [open, trade]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const computedPnl = useMemo(() => {
    const entry = num(form.entryPrice);
    const size = num(form.positionSize);
    if (entry === null || size === null) return null;
    return computePnl(form.direction, entry, num(form.exitPrice), size);
  }, [form.direction, form.entryPrice, form.exitPrice, form.positionSize]);

  const effectivePnl = pnlOverride !== null ? num(pnlOverride) : computedPnl;

  const computedR = useMemo(() => {
    const entry = num(form.entryPrice);
    const size = num(form.positionSize);
    if (entry === null || size === null) return null;
    return computeRMultiple(form.direction, entry, num(form.stopLoss), effectivePnl, size);
  }, [form.direction, form.entryPrice, form.stopLoss, form.positionSize, effectivePnl]);

  const busy =
    createTrade.isPending ||
    updateTrade.isPending ||
    deleteTrade.isPending ||
    uploadAttachment.isPending ||
    deleteAttachment.isPending;

  const chartObjectUrl = useMemo(() => (chartFile ? URL.createObjectURL(chartFile) : null), [chartFile]);
  const pnlObjectUrl = useMemo(() => (pnlFile ? URL.createObjectURL(pnlFile) : null), [pnlFile]);

  useEffect(() => {
    return () => {
      if (chartObjectUrl) URL.revokeObjectURL(chartObjectUrl);
    };
  }, [chartObjectUrl]);

  useEffect(() => {
    return () => {
      if (pnlObjectUrl) URL.revokeObjectURL(pnlObjectUrl);
    };
  }, [pnlObjectUrl]);

  const chartPreviewUrl =
    chartObjectUrl ??
    (trade?.hasChartImage && !removeChart ? `${tradesApi.attachmentUrl(trade.id, "chart")}?v=${trade.updatedAt}` : null);

  const pnlPreviewUrl =
    pnlObjectUrl ??
    (trade?.hasPnlImage && !removePnl ? `${tradesApi.attachmentUrl(trade.id, "pnl")}?v=${trade.updatedAt}` : null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const entry = num(form.entryPrice);
    const size = num(form.positionSize);
    if (!form.title.trim() || !form.symbol.trim() || entry === null || size === null) {
      toast.error("Başlık, sembol, giriş fiyatı ve pozisyon büyüklüğü zorunlu.");
      return;
    }

    // Sunucu bunlari zaten reddediyor, ama sadece "zorunlu alan bos mu" bakmak
    // 0'i gecirip kullaniciya sunucudan donen hatayi bekletiyordu.
    const positives: [string, number | null][] = [
      ["Giriş fiyatı", entry],
      ["Pozisyon büyüklüğü", size],
      ["Çıkış fiyatı", num(form.exitPrice)],
      ["Stop loss", num(form.stopLoss)],
      ["Take profit", num(form.takeProfit)],
    ];
    for (const [label, value] of positives) {
      if (value !== null && !(value > 0)) {
        toast.error(`${label} 0'dan büyük olmalı.`);
        return;
      }
    }

    const payload = {
      title: form.title.trim(),
      // Tarihi "Z" ile gondermek onu UTC gece yarisi yapiyor; negatif UTC farki
      // olan bir saat diliminde liste bir onceki gunu gosterirken aylik istatistik
      // dogru ayi sayiyordu. Saat dilimi eki olmadan gonderiliyor -- tarih neyse o.
      tradeDate: `${form.tradeDate}T00:00:00`,
      symbol: form.symbol.trim().toUpperCase(),
      direction: form.direction,
      entryPrice: entry,
      exitPrice: num(form.exitPrice),
      stopLoss: num(form.stopLoss),
      takeProfit: num(form.takeProfit),
      positionSize: size,
      pnL: pnlOverride !== null ? num(pnlOverride) : null,
      rMultiple: null,
      strategy: form.strategy.trim() || null,
      notes: form.notes.trim() || null,
    };

    // Once the record exists (either editing an existing trade, or a previous
    // attempt in this session already created one), every retry updates that
    // same id instead of creating a new trade.
    const existingId = trade?.id ?? savedTradeId;

    let savedId: string;
    try {
      const saved = existingId
        ? await updateTrade.mutateAsync({ id: existingId, payload })
        : await createTrade.mutateAsync(payload);
      savedId = saved.id;
      setSavedTradeId(saved.id);
    } catch (err) {
      toast.error(describeApiError(err, "Trade kaydedilemedi, tekrar dene."));
      return;
    }

    try {
      if (chartFile) await uploadAttachment.mutateAsync({ id: savedId, slot: "chart", file: chartFile });
      else if (removeChart) await deleteAttachment.mutateAsync({ id: savedId, slot: "chart" });

      if (pnlFile) await uploadAttachment.mutateAsync({ id: savedId, slot: "pnl", file: pnlFile });
      else if (removePnl) await deleteAttachment.mutateAsync({ id: savedId, slot: "pnl" });
    } catch (err) {
      toast.error(
        describeApiError(
          err,
          "Trade kaydedildi ama görsel yüklenemedi — tekrar dene, trade tekrar oluşturulmayacak."
        )
      );
      return;
    }

    toast.success(isEdit || existingId ? "Trade güncellendi." : "Trade eklendi.");
    onClose();
  }

  async function handleDelete() {
    if (!trade) return;
    if (!window.confirm(`"${trade.title}" silinsin mi? Bu işlem geri alınamaz.`)) return;
    try {
      await deleteTrade.mutateAsync(trade.id);
      toast.success("Trade silindi.");
      onClose();
    } catch {
      toast.error("Silinemedi, tekrar dene.");
    }
  }

  return (
    <Overlay
      open={open}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-neutral-50">{isEdit ? "Trade Düzenle" : "Yeni Trade"}</h2>
          {isEdit && trade && (
            <Chip tone={trade.direction === "Long" ? "long" : "short"}>{trade.direction === "Long" ? "Long" : "Short"}</Chip>
          )}
        </div>
      }
    >
      <form id="trade-form" onSubmit={handleSubmit} className="flex h-full flex-col gap-6 lg:flex-row">
        {/* Left: trade data */}
        <div className="flex w-full flex-col gap-4 lg:w-[46%]">
          {/* Sunucu limitleri: baslik 200, sembol 32, strateji 64, not 10000. */}
          <Input label="Başlık" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="ör. BTC breakout retest" maxLength={200} required />

          <div className="grid grid-cols-2 gap-3">
            <Input label="Tarih" type="date" value={form.tradeDate} onChange={(e) => set("tradeDate", e.target.value)} required />
            <Input label="Sembol" value={form.symbol} onChange={(e) => set("symbol", e.target.value)} placeholder="BTCUSDT" maxLength={32} required />
          </div>

          <div>
            <span className="mb-1.5 block text-sm text-neutral-400">Yön</span>
            <Segmented
              value={form.direction}
              onChange={(v) => set("direction", v)}
              options={[
                { value: "Long", label: "Long" },
                { value: "Short", label: "Short" },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Giriş Fiyatı" type="number" step="any" value={form.entryPrice} onChange={(e) => set("entryPrice", e.target.value)} required />
            <Input label="Çıkış Fiyatı" type="number" step="any" value={form.exitPrice} onChange={(e) => set("exitPrice", e.target.value)} placeholder="açıksa boş bırak" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Stop Loss" type="number" step="any" value={form.stopLoss} onChange={(e) => set("stopLoss", e.target.value)} />
            <Input label="Take Profit" type="number" step="any" value={form.takeProfit} onChange={(e) => set("takeProfit", e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Pozisyon Büyüklüğü" type="number" step="any" value={form.positionSize} onChange={(e) => set("positionSize", e.target.value)} required />
            <Input label="Strateji" value={form.strategy} onChange={(e) => set("strategy", e.target.value)} placeholder="ör. Breakout" maxLength={64} />
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
            <div className="flex items-center justify-between">
              <span className="eyebrow text-[11px] text-neutral-400">PnL / R-Multiple</span>
              <label className="flex items-center gap-1.5 text-xs text-neutral-400">
                <input
                  type="checkbox"
                  checked={pnlOverride !== null}
                  onChange={(e) => setPnlOverride(e.target.checked ? String(computedPnl ?? "") : null)}
                  className="accent-accent"
                />
                Manuel PnL gir
              </label>
            </div>
            <div className="mt-2 flex items-end justify-between gap-3">
              {pnlOverride !== null ? (
                <input
                  type="number"
                  step="any"
                  value={pnlOverride}
                  onChange={(e) => setPnlOverride(e.target.value)}
                  className="num w-32 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-xl text-neutral-100 outline-none focus:border-accent/50"
                />
              ) : (
                <span className={`num text-2xl ${pnlColorClass(effectivePnl)}`}>{formatMoney(effectivePnl, { signed: true })}</span>
              )}
              <span className="num text-sm text-neutral-400">{formatR(computedR)}</span>
            </div>
            <p className="mt-1 text-[11px] text-neutral-600">
              Fiyat alanlarından otomatik hesaplanır; komisyon/kayma farkı varsa manuel gir.
            </p>
          </div>
        </div>

        {/* Right: notes + images */}
        <div className="flex w-full flex-col gap-4 lg:w-[54%]">
          <Textarea
            label="Not"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Kurulum, giriş gerekçesi, duygu durumu, çıkarılan ders..."
            maxLength={10000}
            className="min-h-40"
          />

          <div className="grid grid-cols-2 gap-3">
            <ImageDropzone
              label="Grafik Görseli"
              imageUrl={chartPreviewUrl}
              uploading={uploadAttachment.isPending}
              onUpload={(file) => {
                setChartFile(file);
                setRemoveChart(false);
              }}
              onRemove={() => {
                setChartFile(null);
                setRemoveChart(true);
              }}
              onInvalidFile={(reason) => toast.error(reason)}
            />
            <ImageDropzone
              label="PnL Görseli"
              imageUrl={pnlPreviewUrl}
              uploading={uploadAttachment.isPending}
              onUpload={(file) => {
                setPnlFile(file);
                setRemovePnl(false);
              }}
              onRemove={() => {
                setPnlFile(null);
                setRemovePnl(true);
              }}
              onInvalidFile={(reason) => toast.error(reason)}
            />
          </div>
        </div>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-hair pt-4">
        <div>
          {isEdit && (
            <Button type="button" variant="danger" disabled={busy} onClick={handleDelete}>
              <Trash2 size={16} /> Sil
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
            Vazgeç
          </Button>
          <Button type="submit" form="trade-form" disabled={busy}>
            <Save size={16} /> {isEdit ? "Kaydet" : "Ekle"}
          </Button>
        </div>
      </div>
    </Overlay>
  );
}
