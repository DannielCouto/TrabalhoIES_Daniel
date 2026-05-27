"use client";

import { useEffect, useState } from "react";
import { Ticket } from "@/types/ticket";
import SupportStatsBar from "@/components/support/SupportStatsBar";
import SupportTicketQueue from "@/components/support/SupportTicketQueue";
import SupportTicketPanel from "@/components/support/SupportTicketPanel";
import { getAllTickets } from "@/services/api";
import { mockTickets } from "@/services/mock";
import {
  RefreshCw, AlertCircle, Search, Filter,
  Inbox, Clock, CheckCircle2, XCircle, Ticket as TicketIcon
} from "lucide-react";

type FilterStatus = "ALL" | "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

const filters: { value: FilterStatus; label: string; icon: any }[] = [
  { value: "ALL",         label: "All",         icon: TicketIcon },
  { value: "OPEN",        label: "Open",        icon: AlertCircle },
  { value: "IN_PROGRESS", label: "In Progress", icon: Clock },
  { value: "RESOLVED",    label: "Resolved",    icon: CheckCircle2 },
  { value: "CLOSED",      label: "Closed",      icon: XCircle },
];

export default function SupportPage() {
  const [tickets, setTickets]       = useState<Ticket[]>([]);
  const [selected, setSelected]     = useState<Ticket | null>(null);
  const [loading, setLoading]       = useState(true);
  const [useMock, setUseMock]       = useState(false);
  const [filter, setFilter]         = useState<FilterStatus>("OPEN");
  const [search, setSearch]         = useState("");
  const [agentId, setAgentId]       = useState(99);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const p = JSON.parse(stored);
        setAgentId(p.id ?? 99);
      } catch {}
    }
    load();
  }, []);

  useEffect(() => {
    window.addEventListener("ticket:update", load);
    return () => window.removeEventListener("ticket:update", load);
  }, []);

  async function load() {
    setLoading(true);
    try {
      const data = await getAllTickets();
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

  function handleStatusChange(updated: Ticket) {
    setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
    setSelected(updated);
  }

  // Filter + search
  const filtered = tickets
    .filter(t => filter === "ALL" ? true : t.status === filter)
    .filter(t =>
      search.trim() === "" ? true :
        t.subject.toLowerCase().includes(search.toLowerCase()) ||
        String(t.id).includes(search)
    )
    // Sort: URGENT first, then by updatedAt desc
    .sort((a, b) => {
      const priorityOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
      if (a.status !== b.status) {
        // OPEN and IN_PROGRESS first
        const statusOrder = { OPEN: 0, IN_PROGRESS: 1, RESOLVED: 2, CLOSED: 3 };
        return statusOrder[a.status] - statusOrder[b.status];
      }
      if (priorityOrder[a.priority] !== priorityOrder[b.priority])
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const counts = {
    ALL: tickets.length,
    OPEN: tickets.filter(t => t.status === "OPEN").length,
    IN_PROGRESS: tickets.filter(t => t.status === "IN_PROGRESS").length,
    RESOLVED: tickets.filter(t => t.status === "RESOLVED").length,
    CLOSED: tickets.filter(t => t.status === "CLOSED").length,
  };

  return (
    <div className="flex flex-col h-full gap-4">

      {/* ── Top bar ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Support Workspace</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {useMock ? "Demo mode — " : ""}{tickets.length} total tickets
            </p>
          </div>
          <button
            onClick={load}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 transition-colors"
            title="Refresh"
          >
            <RefreshCw size={15} />
          </button>
        </div>

        {/* Stats bar */}
        <SupportStatsBar tickets={tickets} />
      </div>

      {/* Mock warning */}
      {useMock && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-700 flex items-center gap-2">
          <AlertCircle size={13} />
          Backend unavailable — showing demo data. All actions are simulated.
        </div>
      )}

      {/* ── Two-panel workspace ── */}
      <div className="flex gap-4 flex-1 min-h-0">

        {/* Left panel — ticket queue */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-3 min-h-0">

          {/* Search */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
            <Search size={14} className="text-slate-400 flex-shrink-0" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tickets..."
              className="flex-1 text-sm bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
            />
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1.5 flex-wrap">
            {filters.map(f => {
              const Icon = f.icon;
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-white border border-slate-200 text-slate-500 hover:border-blue-200 hover:text-blue-600"
                  }`}
                >
                  <Icon size={10} />
                  {f.label}
                  <span className={`px-1 rounded-full text-[10px] font-bold ${
                    active ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    {counts[f.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Queue list */}
          <div className="flex-1 overflow-y-auto min-h-0">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-20 bg-white rounded-xl border border-slate-100 animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-slate-400 text-sm">
                <Inbox size={28} className="mb-2 opacity-40" />
                No tickets found
              </div>
            ) : (
              <SupportTicketQueue
                tickets={filtered}
                selectedId={selected?.id ?? null}
                onSelect={ticket => setSelected(ticket)}
              />
            )}
          </div>
        </div>

        {/* Right panel — ticket detail */}
        <div className="flex-1 min-h-0 min-w-0">
          {selected ? (
            <SupportTicketPanel
              key={selected.id}
              ticket={selected}
              agentId={agentId}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-white rounded-xl border border-slate-100 shadow-sm text-slate-400">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4">
                <TicketIcon size={28} className="opacity-40" />
              </div>
              <p className="font-semibold text-slate-500">Select a ticket</p>
              <p className="text-sm mt-1 text-slate-400">Choose a ticket from the queue to start responding</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
