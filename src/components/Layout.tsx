import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  BarChart2,
  Users,
  Link2,
  FileText,
  MessageSquarePlus,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import clsx from "clsx";
import { useClient } from "../context/ClientContext";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/reports", label: "Reports", icon: BarChart2 },
  { to: "/meetings", label: "Meetings", icon: Users },
  { to: "/links", label: "Links & Assets", icon: Link2 },
  { to: "/invoices", label: "Invoices", icon: FileText },
  { to: "/request", label: "Request Update", icon: MessageSquarePlus },
];

function NavItem({
  to,
  label,
  icon: Icon,
  onClick,
}: {
  to: string;
  label: string;
  icon: React.ElementType;
  onClick?: () => void;
}) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={onClick}
      className={({ isActive }) =>
        clsx(
          "group relative flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] transition-all duration-150",
          isActive
            ? "bg-white/[0.06] text-zinc-50 font-medium shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
            : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.03]"
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={clsx(
              "absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full transition-all duration-200",
              isActive ? "bg-violet-400" : "bg-transparent group-hover:bg-zinc-700"
            )}
          />
          <Icon
            className={clsx(
              "w-4 h-4 shrink-0 transition-colors",
              isActive ? "text-violet-300" : "text-zinc-500 group-hover:text-zinc-300"
            )}
          />
          {label}
        </>
      )}
    </NavLink>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleNavClick = () => setMobileOpen(false);

  return (
    <div className="min-h-screen flex bg-zinc-950">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-white/[0.06] bg-[#0c0c0f]">
        <SidebarContent onNavClick={handleNavClick} />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 flex flex-col w-72 h-full border-r border-white/[0.06] bg-[#0c0c0f]">
            <SidebarContent onNavClick={handleNavClick} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/[0.06] bg-[#0c0c0f]/85 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-2.5">
            <VellumLogo size="sm" />
            <span className="text-sm font-semibold text-zinc-100 tracking-tight">
              Vellum Labs
            </span>
          </div>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05] transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto bg-aurora">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ onNavClick }: { onNavClick: () => void }) {
  const { client, loading } = useClient();

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="flex items-center gap-3 px-5 pt-6 pb-5">
        <VellumLogo />
        <div>
          <p className="text-[15px] font-semibold text-zinc-50 leading-tight tracking-tight">
            Vellum Labs
          </p>
          <p className="text-[11px] text-zinc-500 leading-tight mt-0.5 uppercase tracking-[0.14em]">
            Client Portal
          </p>
        </div>
      </div>

      <div className="mx-4 mb-4 px-4 py-3 rounded-xl surface">
        <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-[0.14em] mb-1.5">
          Logged in as
        </p>
        {loading ? (
          <div className="h-4 w-24 bg-white/[0.06] rounded animate-pulse mt-1" />
        ) : (
          <>
            <p className="text-sm font-medium text-zinc-100">{client?.name ?? "—"}</p>
            {client?.status && (
              <p className="flex items-center gap-1.5 text-xs text-zinc-500 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/90" />
                {client.status}
              </p>
            )}
          </>
        )}
      </div>

      <nav className="flex-1 px-3 pb-4 space-y-0.5">
        <p className="px-3 pb-2 text-[10px] font-medium text-zinc-600 uppercase tracking-[0.16em]">
          Menu
        </p>
        {NAV.map((item) => (
          <NavItem key={item.to} {...item} onClick={onNavClick} />
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-white/[0.06]">
        <p className="text-[11px] text-zinc-600 leading-relaxed">
          {"©"} 2026 Vellum Labs
          <br />
          All data is confidential.
        </p>
      </div>
    </div>
  );
}

function VellumLogo({ size = "md" }: { size?: "sm" | "md" }) {
  const s = size === "sm" ? "w-7 h-7 rounded-[9px]" : "w-9 h-9 rounded-[11px]";
  return (
    <div
      className={clsx(
        s,
        "relative shrink-0 flex items-center justify-center",
        "bg-gradient-to-br from-violet-500 via-violet-600 to-indigo-700",
        "shadow-[0_4px_14px_-4px_rgba(139,92,246,0.55),inset_0_1px_0_0_rgba(255,255,255,0.25)]"
      )}
    >
      <span
        className={clsx(
          "font-display text-white leading-none translate-y-[0.5px]",
          size === "sm" ? "text-[15px]" : "text-lg"
        )}
      >
        V
      </span>
    </div>
  );
}
