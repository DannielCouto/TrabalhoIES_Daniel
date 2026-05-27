"use client";

import { Ticket } from "@/types/ticket";
import { AlertCircle, Clock, CheckCircle2, Flame } from "lucide-react";

interface Props { tickets: Ticket[]; }

export default function SupportStatsBar({ tickets }: Props) {
  const open       = tickets.filter(t => t.status === "OPEN").length;
  const inProgress = tickets.filter(t => t.status === "IN_PROGRESS").length;
  const resolved   = tickets.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length;
  const urgent     = tickets.filter(t => t.priority === "URGENT" && (t.status === "OPEN" || t.status === "IN_PROGRESS")).length;

  const stats = [
    { label: "Open",        value: open,       icon: AlertCircle,  bg: "bg-blue-50",   text: "text-blue-700",  iconColor: "text-blue-500" },
    { label: "In Progress", value: inProgress, icon: Clock,        bg: "bg-amber-50",  text: "text-amber-700", iconColor: "text-amber-500" },
    { label: "Resolved",    value: resolved,   icon: CheckCircle2, bg: "bg-green-50",  text: "text-green-700", iconColor: "text-green-500" },
    { label: "Urgent",      value: urgent,     icon: Flame,        bg: "bg-red-50",    text: "text-red-700",   iconColor: "text-red-500" },
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {stats.map(s => {
        const Icon = s.icon;
        return (
          <div key={s.label} className={`${s.bg} rounded-xl px-4 py-3 flex items-center gap-3`}>
            <Icon size={18} className={s.iconColor} />
            <div>
              <p className={`text-xl font-bold leading-none ${s.text}`}>{s.value}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">{s.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
