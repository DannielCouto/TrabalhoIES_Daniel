"use client";

import { useEffect, useState } from "react";
import { Ticket } from "@/types/ticket";
import { 
  Plus, ShieldCheck, MapPin, Timer, CreditCard, AlertTriangle, 
  MessageSquare, RefreshCw, Ticket as TicketIcon, AlertCircle, 
  Clock, CheckCircle2, XCircle, InboxIcon 
} from "lucide-react";

// IMports from Components
import TicketCard from "@/components/tickets/TicketCard";
import TicketForm from "@/components/tickets/TicketForm";
import TicketDetails from "@/components/tickets/TicketDetails";

// API e Mocks (mock é de exemplo)
import { getMyTickets, getAllTickets } from "@/services/api";
import { mockTickets } from "@/services/mock";

type FilterStatus = "ALL" | "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

const filterTabs: { value: FilterStatus; label: string; icon: any }[] = [
  { value: "ALL",          label: "All",         icon: TicketIcon },
  { value: "OPEN",         label: "Open",        icon: AlertCircle },
  { value: "IN_PROGRESS",  label: "In Progress", icon: Clock },
  { value: "RESOLVED",     label: "Resolved",    icon: CheckCircle2 },
  { value: "CLOSED",       label: "Closed",      icon: XCircle },
];

export default function TicketsPage() {
  // Estados to control what appear on screen (era o que faltava)
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilter] = useState<FilterStatus>("ALL");
  const [useMock, setUseMock] = useState(false);
  const [currentUser, setCurrentUser] = useState({ id: 1, role: "driver" });

  const isAgent = currentUser.role === "SUPPORT_AGENT" || currentUser.role === "ADMIN";

  // Lógica de Carregamento
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCurrentUser({ id: parsed.id ?? 1, role: parsed.role ?? "driver" });
      } catch {}
    }
    loadTickets();
  }, []);

  useEffect(() => {
    window.addEventListener("ticket:update", loadTickets);
    return () => window.removeEventListener("ticket:update", loadTickets);
  }, [isAgent]);

  async function loadTickets() {
    setLoading(true);
    try {
      const data = isAgent ? await getAllTickets() : await getMyTickets();
      const list = data?.content ?? data ?? [];
      setTickets(Array.isArray(list) ? list : []);
      setUseMock(false);
    } catch {
      setTickets(mockTickets);
      setUseMock(true);
    } finally {
      setLoading(false);
    }
  }

  const handleTicketCreated = () => {
    // Ticket created callback — integration handled inside TicketForm/service
    setIsFormOpen(false);
    loadTickets();
  };

  const filteredTickets = tickets.filter((t) =>
    filterStatus === "ALL" ? true : t.status === filterStatus
  );

  const counts = {
    ALL: tickets.length,
    OPEN: tickets.filter((t) => t.status === "OPEN").length,
    IN_PROGRESS: tickets.filter((t) => t.status === "IN_PROGRESS").length,
    RESOLVED: tickets.filter((t) => t.status === "RESOLVED").length,
    CLOSED: tickets.filter((t) => t.status === "CLOSED").length,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-0 pb-20 space-y-8 md:space-y-12">
      
      {/**Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Support & Tickets</h1>
          <p className="text-slate-500 font-medium">Manage your active reservations and support requests.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={loadTickets}
            className="p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-500 transition-colors"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
          {!isAgent && (
            <button onClick={() => setIsFormOpen(true)}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-100"
            >
              <Plus size={18} />
              New Ticket
            </button>
          )}
        </div>
      </div>

      {/* Botão: Support Tickets Session */}
      <div className="pt-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500"><MessageSquare size={20} /></div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{isAgent ? "Support Queue" : "Ticket History"}</h2>
              <p className="text-xs text-slate-400 font-medium">{tickets.length} total requests</p>
            </div>
          </div>

          {/* Filtros */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {filterTabs.map((tab) => {
              const Icon = tab.icon;
              const active = filterStatus === tab.value;
              return (
                <button key={tab.value} onClick={() => setFilter(tab.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    active ? "bg-blue-600 text-white shadow-sm" : "bg-white border border-slate-200 text-slate-500 hover:border-blue-200"
                  }`}
                >
                  <Icon size={12} /> {tab.label}
                  <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${active ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-500"}`}>
                    {counts[tab.value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/**Tickets list, on click it must show the details */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4">
            {[1, 2].map(i => <div key={i} className="h-32 bg-slate-50 rounded-3xl animate-pulse" />)}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="py-20 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
            <InboxIcon size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 font-medium">No tickets found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
            {filteredTickets.map((ticket) => (
              <TicketCard 
                key={ticket.id} 
                ticket={ticket} 
                onClick={() => setSelectedTicket(ticket)}
              />
            ))}
          </div>
        )}

        {/* Inferior Banner */}
        <div className="bg-slate-50 rounded-[2rem] p-6 md:p-8 border border-slate-200 flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-slate-400 shadow-sm flex-shrink-0">
            <AlertTriangle size={32} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h4 className="font-bold text-slate-900">Found a sensor issue?</h4>
            <p className="text-sm text-slate-500 mt-1 max-w-2xl">Help us maintain accuracy by reporting incorrect data. Your privacy is protected.</p>
          </div>
          <button onClick={() => setIsFormOpen(true)} className="bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-xl font-bold text-sm hover:bg-slate-50 transition">
            Report Issue
          </button>
        </div>
      </div>

      {/**Modals */}
      {isFormOpen && (
        <TicketForm
          onCancel={() => setIsFormOpen(false)}
          onCreated={handleTicketCreated}
        />
      )}

      {selectedTicket && (
        <TicketDetails 
          ticket={selectedTicket} 
          currentUserId={currentUser.id}
          isAgent={isAgent}
          onClose={() => setSelectedTicket(null)}
          onStatusChange={loadTickets}
        />
      )}
    </div>
  );
}