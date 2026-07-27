import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import type { LucideIcon } from "lucide-react";

/* ────────────────────────────────────────────────────────────────
   Design tokens — dense, dark "terminal" look. Radius scale: 2xl =
   surface, xl = control, full = pill. One hairline, one field look.
   ──────────────────────────────────────────────────────────────── */

export const fieldCls =
  "w-full rounded-xl border border-white/[0.07] bg-black/25 px-3 py-2.5 text-sm text-neutral-100 outline-none transition-colors placeholder:text-neutral-600 focus:border-accent/50 focus:bg-black/35 disabled:opacity-40";

type Accent = "accent" | "profit" | "loss" | "neutral";

/* ---------- Surfaces ---------- */

export function Card({
  children,
  className = "",
  flat = false,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  flat?: boolean;
  padded?: boolean;
}) {
  const surface = flat
    ? "border-white/[0.06] bg-white/[0.025]"
    : "border-white/[0.08] bg-white/[0.04] shadow-lg shadow-black/20 backdrop-blur-xl";
  return (
    <div className={`rounded-2xl border ${surface} ${padded ? "p-5" : ""} ${className}`}>{children}</div>
  );
}

const sectionTitleColor: Record<Accent, string> = {
  neutral: "text-neutral-400",
  accent: "text-accent",
  profit: "text-profit",
  loss: "text-loss",
};

export function SectionTitle({ children, accent = "neutral" }: { children: ReactNode; accent?: Accent }) {
  return <h2 className={`eyebrow mb-3 text-[12px] ${sectionTitleColor[accent]}`}>{children}</h2>;
}

/* ---------- Controls ---------- */

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "solid" | "soft" | "ghost" | "danger";
}

export function Button({ variant = "solid", className = "", ...props }: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
  const styles: Record<NonNullable<ButtonProps["variant"]>, string> = {
    solid: "bg-accent text-accentink hover:brightness-110",
    soft: "bg-accent/12 text-accent hover:bg-accent/20",
    ghost: "text-neutral-300 hover:bg-white/[0.06]",
    danger: "bg-loss/12 text-loss hover:bg-loss/20",
  };
  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />;
}

type IconTone = "default" | "accent" | "danger" | "active";

const iconTone: Record<IconTone, string> = {
  default: "text-neutral-400 hover:bg-white/[0.07] hover:text-neutral-100",
  accent: "bg-accent/12 text-accent hover:bg-accent/20",
  danger: "text-neutral-500 hover:bg-loss/15 hover:text-loss",
  active: "bg-accent/20 text-accent",
};

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  tone?: IconTone;
  size?: number;
}

/** Icon-only action with a real 36px touch target. */
export function IconButton({ icon: Icon, tone = "default", size = 16, className = "", ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-40 ${iconTone[tone]} ${className}`}
      {...props}
    >
      <Icon size={size} />
    </button>
  );
}

export interface SegmentOption<T> {
  value: T;
  label: ReactNode;
  icon?: LucideIcon;
}

export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  size = "md",
}: {
  value: T;
  onChange: (v: T) => void;
  options: SegmentOption<T>[];
  size?: "sm" | "md";
}) {
  const pad = size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-2 text-sm";
  return (
    <div className="inline-flex gap-1 rounded-xl border border-white/[0.06] bg-black/20 p-1">
      {options.map((o) => {
        const active = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={String(o.value)}
            type="button"
            onClick={() => onChange(o.value)}
            className={`flex items-center gap-1.5 rounded-lg font-medium transition-colors ${pad} ${
              active ? "bg-accent/15 text-accent" : "text-neutral-400 hover:text-neutral-100"
            }`}
          >
            {Icon && <Icon size={14} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

type ChipTone = "neutral" | "accent" | "profit" | "loss" | "long" | "short";

const chipTone: Record<ChipTone, string> = {
  neutral: "bg-white/[0.06] text-neutral-300",
  accent: "bg-accent/12 text-accent",
  profit: "bg-profit/12 text-profit",
  loss: "bg-loss/12 text-loss",
  long: "bg-long/12 text-long",
  short: "bg-short/12 text-short",
};

export function Chip({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: ChipTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${chipTone[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className = "", ...props }: InputProps) {
  return (
    <label className="flex w-full flex-col gap-1.5 text-sm">
      {label && <span className="text-neutral-400">{label}</span>}
      <input className={`${fieldCls} ${className}`} {...props} />
    </label>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function Textarea({ label, className = "", ...props }: TextareaProps) {
  return (
    <label className="flex h-full w-full flex-col gap-1.5 text-sm">
      {label && <span className="text-neutral-400">{label}</span>}
      <textarea className={`${fieldCls} min-h-32 flex-1 resize-none ${className}`} {...props} />
    </label>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  children: ReactNode;
}

export function Select({ label, children, className = "", ...props }: SelectProps) {
  return (
    <label className="flex w-full flex-col gap-1.5 text-sm">
      {label && <span className="text-neutral-400">{label}</span>}
      <select className={`${fieldCls} ${className}`} {...props}>
        {children}
      </select>
    </label>
  );
}

/* ---------- Data display ---------- */

export function Stat({
  label,
  value,
  sub,
  accent = "neutral",
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  accent?: Accent;
}) {
  const valueColor =
    accent === "neutral" ? "text-neutral-100" : accent === "profit" ? "text-profit" : accent === "loss" ? "text-loss" : "text-accent";
  return (
    <Card className="flex flex-col gap-1">
      <span className="eyebrow text-[11px] text-neutral-400">{label}</span>
      <span className={`num text-2xl ${valueColor}`}>{value}</span>
      {sub != null && <span className="text-xs text-neutral-400">{sub}</span>}
    </Card>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-8 text-accent">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  tone = "empty",
  children,
}: {
  icon?: LucideIcon;
  title?: string;
  tone?: "empty" | "error";
  children?: ReactNode;
}) {
  const isError = tone === "error";
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      {Icon && (
        <div className={`rounded-2xl p-3 ${isError ? "bg-loss/10 text-loss" : "bg-white/[0.04] text-neutral-500"}`}>
          <Icon size={26} strokeWidth={1.75} />
        </div>
      )}
      {title && <p className={`text-sm font-semibold ${isError ? "text-loss" : "text-neutral-300"}`}>{title}</p>}
      {children && <p className="max-w-xs text-sm text-neutral-500">{children}</p>}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-white/[0.05] ${className}`} />;
}

export function ListSkeleton({ rows = 3, height = "h-12" }: { rows?: number; height?: string }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className={`w-full ${height}`} />
      ))}
    </div>
  );
}

/* ---------- Trading-specific formatting helpers ---------- */

export function formatMoney(value: number | null | undefined, opts: { signed?: boolean } = {}) {
  if (value === null || value === undefined) return "—";
  const sign = opts.signed && value > 0 ? "+" : "";
  return `${sign}${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Fiyatlari buyukluklerine gore anlamli basamakla basar.
 * Ham basildiginda 67234.5 ile 0.000012 ayni kolonda hizalanmiyordu.
 */
export function formatPrice(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  const abs = Math.abs(value);
  const digits = abs >= 100 ? 2 : abs >= 1 ? 4 : 6;
  return value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatPercent(value: number | null | undefined, digits = 1) {
  if (value === null || value === undefined) return "—";
  return `${value.toFixed(digits)}%`;
}

export function formatR(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}R`;
}

export function pnlColorClass(value: number | null | undefined) {
  if (value === null || value === undefined || value === 0) return "text-neutral-400";
  return value > 0 ? "text-profit" : "text-loss";
}
