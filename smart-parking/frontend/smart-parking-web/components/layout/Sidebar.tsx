"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X, Car, Ticket, LayoutDashboard, BarChart3, Radio, Building2, ShieldCheck, Headphones, CalendarDays } from "lucide-react";

const linksByRole: Record<string, { href: string; label: string; icon: any }[]> = {
  driver: [
    { href: "/dashboard/park", label: "Parking Spots", icon: Car },
    { href: "/dashboard/reservations", label: "My Reservations", icon: CalendarDays },
    { href: "/dashboard/tickets", label: "My Tickets", icon: Ticket }, /**Report Issues */
  ],
  manager: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/manager", label: "Manager Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/park", label: "Live View", icon: Car },
    { href: "/dashboard/reservations", label: "All Reservations", icon: CalendarDays },
    // Removed links to pages that are not implemented (analytics, sensors, parks)
    { href: "/dashboard/support/register", label: "Create Support", icon: Headphones },
    { href: "/dashboard/tickets", label: "Issue Logs", icon: Ticket }, 
  ],
  support: [
    { href: "/dashboard/support", label: "Workspace", icon: Headphones },
  ],
};

interface SidebarProps {
  onClose?: () => void;
  collapsed?: boolean;
}

export default function Sidebar({onClose,collapsed = false}: SidebarProps) {
  const pathname = usePathname();
  /**Role e user name tem de vir do backend/auth context.*/
  const [role, setRole] = useState("driver");
  const [userName, setUserName] = useState("");

  /**Load user do localStorage, o que depois deve ser substituído por JWT/session */
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      // Map backend role values (e.g. ADMIN, SUPPORT_AGENT, CUSTOMER)
      // to the local role keys used in linksByRole: driver|manager|support
      const raw = (parsed.role ?? "").toString().toLowerCase();
      if (raw.includes("admin") || raw.includes("manager")) setRole("manager");
      else if (raw.includes("support")) setRole("support");
      else setRole("driver");
      setUserName(parsed.name ?? "");
    }
  }, []);

  /**Choose links dependendo do role */
  const links = linksByRole[role] ?? linksByRole.driver;

  return (
    <aside className={`h-full bg-white border-r flex flex-col shadow-sm transition-all duration-300 ease-in-out ${collapsed ? "w-20" : "w-64"}`}>

      {/* Cabeçalho - Header da Sidebar*/}
      <div className={`h-16 flex items-center border-b ${collapsed ? "justify-center" : "px-6 justify-between"}`}
      >
        {/* Botão fechar mobile */}
        {onClose && !collapsed && (
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 transition-colors"
          >
            <X size={18} />
          </button>
        )}

        {/* Logo e o nome da App */}
        <div className={`flex flex-col transition-all duration-300 ${collapsed ? "items-center" : ""} `}
        >
          {/* qnd collapsed mostra apenas UA */}
          <h2 className="font-bold text-slate-800 text-lg">
            {collapsed ? "UA" : "UAveiro"}
          </h2>

          {/* Só aparece quando expandido */}
          {!collapsed && (
            <p className="text-xs text-slate-400">
              2025/2026
            </p>
          )}
        </div>
      </div>

      {/* Navegation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {!collapsed && <p className="text-[10px] font-bold text-slate-400 px-4 mb-2 uppercase tracking-widest">Main Menu</p>}
        {links.map((link) => {
          const Icon = link.icon;

          /**Link ativo */
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose} /* fecha sidebar no mobile ao navegar */
              className={`flex items-center ${collapsed ? "justify-center" : "gap-3 px-4"} py-3 rounded-xl transition-all duration-200 group ${
                active 
                  ? "bg-blue-600 text-white shadow-md shadow-blue-100" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
              }`}
            >
              <Icon size={18} className={`${active ? "text-white" : "group-hover:scale-110 transition-transform"}`} />
              {!collapsed && <span className="text-sm font-semibold">{link.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Rodapé - info do utilizador (Role Badge) */}
      <div className="p-4 border-t border-slate-50">
        <div className={`bg-slate-50 rounded-2xl p-3 border border-slate-100 flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-blue-600 shadow-sm">
            <ShieldCheck size={16} />
          </div>
          {!collapsed && (
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase leading-none">Access Level</p>
              <p className="text-xs font-bold text-slate-800 capitalize mt-1">{role} System</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}