"use client";
export const dynamic = "force-dynamic";
import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  /**Mobile sidebar */
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /**Desktop collapsed sidebar*/
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">

      {/* Fundo escuro no mobile quando sidebar está aberta */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full z-40 transition-all duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static
          ${collapsed ? "lg:w-20" : "lg:w-64"}
        `}>
        <Sidebar
          collapsed={collapsed}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          onToggleSidebar={() => setCollapsed((prev) => !prev)}
        />

        {/* Área de conteúdo com scroll */}
        <main className="flex-1 overflow-auto p-6 flex flex-col min-h-0">
          {children}
        </main>
      </div>

    </div>
  );
}