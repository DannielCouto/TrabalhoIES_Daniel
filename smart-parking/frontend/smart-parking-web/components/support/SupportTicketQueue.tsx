"use client";

import { Ticket } from "@/types/ticket";
import { AlertCircle, Clock, CheckCircle2, XCircle, Flame, User } from "lucide-react";

const statusConfig = {
  OPEN:        { label: "Open",        color: "bg-blue-100 text-blue-700",   dot: "bg-blue-500",   icon: AlertCircle },
  IN_PROGRESS: { label: "In Progress", color: "bg-amber-100 text-amber-700", dot: "bg-amber-500",  icon: Clock },
  RESOLVED:    { label: "Resolved",    color: "bg-green-100 text-green-700", dot: "bg-green-500",  icon: CheckCircle2 },
  CLOSED:      { label: "Closed",      color: "bg-slate-100 text-slate-500", dot: "bg-slate-400",  icon: XCircle },
};

const priorityConfig = {
  LOW:    { label: "Low",    bar: "bg-slate-200",  text: "text-slate-400" },
  MEDIUM: { label: "Medium", bar: "bg-blue-400",   text: "text-blue-500" },
  HIGH:   { label: "High",   bar: "bg-amber-400",  text: "text-amber-500" },
  URGENT: { label: "Urgent", bar: "bg-red-500",    text: "text-red-500" },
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
  tickets: Ticket[];
  selectedId: number | null;
  onSelect: (ticket: Ticket) => void;
}

export default function SupportTicketQueue({ tickets, selectedId, onSelect }: Props) {
  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-slate-400 text-sm">
        <CheckCircle2 size={28} className="mb-2 opacity-40" />
        No tickets in this queue
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {tickets.map(ticket => {
        const status   = statusConfig[ticket.status];
        const priority = priorityConfig[ticket.priority];
        const isActive = ticket.id === selectedId;
        const isUrgent = ticket.priority === "URGENT";

        return (
          <button
            key={ticket.id}
            onClick={() => onSelect(ticket)}
            className={`w-full text-left rounded-xl p-3.5 transition-all duration-150 border group ${
              isActive
                ? "bg-blue-600 border-blue-600 shadow-md shadow-blue-100"
                : "bg-white border-slate-100 hover:border-blue-200 hover:shadow-sm"
            }`}
          >
            {/* Top row */}
            <div className="flex items-center gap-2 mb-2">
              {/* Priority bar */}
              <div className={`w-1 h-8 rounded-full flex-shrink-0 ${isActive ? "bg-white/40" : priority.bar}`} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className={`text-[10px] font-mono ${isActive ? "text-blue-200" : "text-slate-400"}`}>
                    #{ticket.id}
                  </span>
                  {isUrgent && !isActive && (
                    <Flame size={10} className="text-red-500" />
                  )}
                  <span className={`text-[10px] font-semibold ml-auto ${isActive ? "text-blue-200" : priority.text}`}>
                    {priority.label}
                  </span>
                </div>
                <p className={`text-sm font-semibold truncate leading-tight ${isActive ? "text-white" : "text-slate-800"}`}>
                  {ticket.subject}
                </p>
              </div>
            </div>

            {/* Status + time */}
            <div className="flex items-center justify-between pl-3">
              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                isActive ? "bg-white/20 text-white" : status.color
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-white" : status.dot}`} />
                {status.label}
              </span>
              <span className={`text-[10px] ${isActive ? "text-blue-200" : "text-slate-400"}`}>
                {timeAgo(ticket.updatedAt)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
