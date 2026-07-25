import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

/** Full-height slide-over panel anchored to the right — hosts the trade form. */
export default function Overlay({
  open,
  onClose,
  children,
  title,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-ink/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-5xl flex-col border-l border-hair bg-panel/95 shadow-2xl backdrop-blur-xl animate-[panel-in_0.2s_ease-out]">
        <div className="flex items-center justify-between border-b border-hair px-6 py-4">
          <div className="min-w-0">{title}</div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Kapat"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
