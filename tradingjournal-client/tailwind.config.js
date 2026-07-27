/** @type {import('tailwindcss').Config} */
export default {
  // Not: darkMode ayari yok — tema kosulsuz koyu (bkz. index.css).
  // "class" birakmak, kodda tek bir dark: sinifi yokken ileride yaniltirdi.
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        cond: ['"Space Grotesk"', "Inter", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        // Deep-slate "terminal" surfaces.
        ink: "#0A0E14",
        panel: "#0E131C",
        card: "#131A26",
        card2: "#1A2233",
        hair: "rgba(255,255,255,0.08)",

        // Primary accent — electric blue, used for focus/actions/links.
        accent: "#3B82F6",
        accent2: "#8B5CF6",
        accentink: "#04060B",

        // Trading semantics — the only colors that carry real meaning in a journal.
        profit: "#22C55E", // wins / positive PnL / long
        loss: "#EF4444", // losses / negative PnL / short

        // DIKKAT: burada "neutral" TANIMLAMA. Tailwind extend, bir olcegin
        // (neutral: {50..950}) uzerine duz string yazilinca birlestirmez,
        // komple ezer — text-neutral-400 gibi 60+ sinif sessizce hic CSS
        // uretmez ve tum metin hiyerarsisi duzlesir. Ayri isim kullan:
        muted: "#94A3B8", // breakeven / open / no data

        long: "#22C55E",
        short: "#F97316",
      },
      boxShadow: {
        glow: "0 10px 40px -12px rgba(59,130,246,0.45)",
        glowProfit: "0 10px 30px -12px rgba(34,197,94,0.4)",
        glowLoss: "0 10px 30px -12px rgba(239,68,68,0.4)",
      },
      backgroundImage: {
        "accent-grad": "linear-gradient(135deg,#3B82F6 0%,#8B5CF6 100%)",
      },
    },
  },
  plugins: [],
}
