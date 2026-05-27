"use client";

import { useEffect, useState } from "react";
import { Menu, User, ChevronDown, LogOut } from "lucide-react";
import NotificationPanel from "@/components/notifications/NotificationPanel";

interface HeaderProps {
  onMenuClick: () => void;
  onToggleSidebar: () => void;
}

export default function Header({ onMenuClick, onToggleSidebar }: HeaderProps) {

  const [user, setUser] = useState({ id: 0, name: "User", role: "driver" });
  const [openProfile, setOpenProfile] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser({
          id:   parsed.id   ?? 0,
          name: parsed.name ?? parsed.email ?? "User",
          role: parsed.role ?? "driver",
        });
      } catch {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <header className="h-16 bg-white border-b flex items-center justify-between px-4 sticky top-0 z-30 shadow-sm">

      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="hidden lg:flex items-center justify-center w-10 h-10 rounded-xl hover:bg-slate-50 text-slate-500 hover:text-blue-600 transition-all border border-transparent hover:border-slate-200"
        >
          <Menu size={20} />
        </button>
        <button
          onClick={onMenuClick}
          className="lg:hidden flex items-center justify-center w-10 h-10 rounded-xl hover:bg-slate-50 text-slate-500 transition-all"
        >
          <Menu size={20} />
        </button>
        <div className="flex flex-col">
          <h1 className="text-sm font-bold text-slate-900 leading-tight">Smart Parking</h1>
          <p className="text-[10px] font-medium text-blue-600 uppercase tracking-wider">Management System</p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* ── Real notification bell ── */}
        {user.role !== "support" && <NotificationPanel userId={user.id} userRole={user.role} />}

        <div className="h-8 w-[1px] bg-slate-200 mx-1 hidden sm:block" />

        {/* User profile */}
        <div className="relative">
          <button
            onClick={() => setOpenProfile(p => !p)}
            className="flex items-center gap-3 p-1 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center text-white shadow-blue-200 shadow-md">
              <User size={18} />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-slate-900 leading-none">{user.name}</p>
              <p className="text-[10px] text-slate-500 mt-1 capitalize font-medium">{user.role}</p>
            </div>
            <ChevronDown size={14} className={`text-slate-400 transition-transform duration-300 ${openProfile ? "rotate-180" : ""}`} />
          </button>

          {openProfile && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-50 mb-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Signed in as</p>
                <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={16} />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
