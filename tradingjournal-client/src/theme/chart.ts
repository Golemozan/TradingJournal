/* ────────────────────────────────────────────────────────────────
   Grafik renk/stil sabitleri.

   Recharts SVG ciziyor ve Tailwind sinifi kabul etmiyor; bu yuzden
   grafik renkleri kod tarafinda yasamak zorunda. Tek dosyada tutuluyor
   ki tailwind.config.js ile ayni degerler uc ayri grafik dosyasina
   dagilmis hex'ler halinde tekrarlanmasin.

   Bir renk degistirilecekse: once tailwind.config.js, sonra burasi.
   ──────────────────────────────────────────────────────────────── */

export const CHART = {
  profit: "#22C55E", // tailwind: profit
  loss: "#EF4444", // tailwind: loss
  accent: "#3B82F6", // tailwind: accent
  long: "#22C55E", // tailwind: long
  short: "#F97316", // tailwind: short

  axisTick: "#64748B",
  categoryTick: "#94A3B8",
  gridLine: "rgba(255,255,255,0.06)",
  zeroLine: "rgba(255,255,255,0.2)",
  cursorFill: "rgba(255,255,255,0.04)",
  emptyRing: "rgba(255,255,255,0.05)",
} as const;

/** Tum grafik tooltip'leri ayni kutuyu kullansin. */
export const TOOLTIP_STYLE = {
  background: "#131A26", // tailwind: card
  border: "1px solid rgba(255,255,255,0.08)", // tailwind: hair
  borderRadius: 12,
  fontSize: 12,
} as const;

export const TOOLTIP_LABEL_STYLE = { color: CHART.categoryTick } as const;

/** Eksen tick'leri: 12500 -> "12.5k", 950 -> "950". */
export function formatAxisNumber(value: number) {
  if (Math.abs(value) >= 1000) {
    const k = value / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return String(value);
}
