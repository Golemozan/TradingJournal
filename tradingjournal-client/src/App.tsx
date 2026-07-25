import { LayoutDashboard, LineChart, NotebookPen } from "lucide-react";
import { NavLink, Route, Routes } from "react-router-dom";
import DashboardPage from "./sections/DashboardPage";
import TradesPage from "./sections/TradesPage";

const navLinkCls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
    isActive ? "bg-accent/15 text-accent" : "text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-100"
  }`;

export default function App() {
  return (
    <div className="min-h-dvh">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-grad shadow-glow">
              <LineChart size={19} className="text-accentink" />
            </div>
            <div className="leading-none">
              <div className="font-cond text-2xl font-bold tracking-tight grad-text">Trading Journal</div>
              <div className="mt-1 text-xs text-neutral-500">kişisel trade günlüğü</div>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-2xl border border-hair bg-white/[0.03] p-1">
            <NavLink to="/" end className={navLinkCls}>
              <LayoutDashboard size={15} /> Dashboard
            </NavLink>
            <NavLink to="/trades" className={navLinkCls}>
              <NotebookPen size={15} /> Trade'ler
            </NavLink>
          </nav>
        </header>

        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/trades" element={<TradesPage />} />
        </Routes>

        <footer className="mt-10 text-center text-xs text-neutral-600">Trading Journal · kişisel işlem günlüğü</footer>
      </div>
    </div>
  );
}
