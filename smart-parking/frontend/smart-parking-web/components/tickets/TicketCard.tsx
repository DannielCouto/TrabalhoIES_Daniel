"use client";

import { Ticket } from "@/types/ticket";
import { AlertCircle, Clock, CheckCircle2, XCircle, ChevronRight, ExternalLink } from "lucide-react";

const statusConfig = {
  OPEN:         { label: "Open",        color: "bg-emerald-50 text-emerald-700",   icon: AlertCircle },
  IN_PROGRESS: { label: "In Progress", color: "bg-blue-50 text-blue-700",         icon: Clock },
  RESOLVED:    { label: "Resolved",    color: "bg-green-100 text-green-700",      icon: CheckCircle2 },
  CLOSED:      { label: "Closed",      color: "bg-slate-100 text-slate-500",      icon: XCircle },
};

const priorityConfig = {
  LOW:    { label: "Low Priority",    color: "bg-blue-50 text-blue-700 border-blue-100" },
  MEDIUM: { label: "Medium Priority", color: "bg-amber-50 text-amber-700 border-amber-100" },
  HIGH:   { label: "High Priority",   color: "bg-red-50 text-red-700 border-red-100" },
  URGENT: { label: "Urgent Priority", color: "bg-red-100 text-red-900 border-red-200" },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

interface Props {
  ticket: Ticket;
  onClick: () => void;
}

export default function TicketCard({ ticket, onClick }: Props) {
  const status = statusConfig[ticket.status as keyof typeof statusConfig] || statusConfig.OPEN;
  const priority = priorityConfig[ticket.priority as keyof typeof priorityConfig] || priorityConfig.MEDIUM;
  const StatusIcon = status.icon;

  return (
    <div onClick={onClick}
      className="bg-white rounded-[1.5rem] md:rounded-[2rem] border border-slate-200 p-5 md:p-6 hover:shadow-lg transition-all duration-300 group cursor-pointer active:scale-[0.98] md:active:scale-100"
    >
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-4">
        <div className="space-y-2 flex-1 min-w-0 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${priority.color}`}>
              {priority.label}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${status.color}`}>
              <StatusIcon size={10} />
              {status.label}
            </span>
          </div>
          <h3 className="font-bold text-slate-900 text-base md:text-lg group-hover:text-blue-600 transition-colors truncate">
            {ticket.subject}
          </h3>
          <p className="text-xs md:text-sm text-slate-500 line-clamp-2 leading-relaxed">
            {ticket.description}
          </p>
        </div>
        <button 
          className="hidden md:block p-3 bg-slate-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all duration-300"
        >
          <ExternalLink size={18} />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-50">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ticket ID</p>
          <p className="text-xs font-mono font-bold text-slate-700">#{ticket.id}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Activity</p>
          <p className="text-xs font-semibold text-slate-700">{timeAgo(ticket.updatedAt)}</p>
        </div>
        <div className="hidden sm:block">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Opened</p>
          <p className="text-xs font-semibold text-slate-700">{timeAgo(ticket.createdAt)}</p>
        </div>
        <button 
          onClick={onClick}
          className="col-span-2 sm:col-span-1 bg-slate-900 text-white text-xs font-bold py-2.5 rounded-xl hover:bg-blue-600 transition-all shadow-sm"
        >
          View Details
        </button>
      </div>
    </div>
  );
}
