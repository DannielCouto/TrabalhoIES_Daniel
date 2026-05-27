"use client";

import { useEffect, useRef, useState } from "react";
import { Ticket, TicketMessage } from "@/types/ticket";
import {
  Send, Clock, CheckCircle2, AlertCircle, XCircle,
  ChevronDown, User, Headphones, Flame, Tag, Calendar
} from "lucide-react";
import { getTicketMessages, sendTicketMessage, updateTicketStatus, updateTicketPriority } from "@/services/api";
import { mockMessages } from "@/services/mock";

const statusConfig = {
  OPEN:        { label: "Open",        color: "bg-blue-100 text-blue-700",   icon: AlertCircle },
  IN_PROGRESS: { label: "In Progress", color: "bg-amber-100 text-amber-700", icon: Clock },
  RESOLVED:    { label: "Resolved",    color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  CLOSED:      { label: "Closed",      color: "bg-slate-100 text-slate-500", icon: XCircle },
};

const priorityConfig = {
  LOW:    { label: "Low",    color: "bg-slate-100 text-slate-500" },
  MEDIUM: { label: "Medium", color: "bg-blue-100 text-blue-600" },
  HIGH:   { label: "High",   color: "bg-amber-100 text-amber-600" },
  URGENT: { label: "Urgent", color: "bg-red-100 text-red-600" },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

interface Props {
  ticket: Ticket;
  agentId: number;
  onStatusChange: (updated: Ticket) => void;
}

export default function SupportTicketPanel({ ticket, agentId, onStatusChange }: Props) {
  const [messages, setMessages]         = useState<TicketMessage[]>([]);
  const [newMessage, setNewMessage]     = useState("");
  const [sending, setSending]           = useState(false);
  const [updatingStatus, setUpdating]     = useState(false);
  const [showStatusMenu, setShowStatus]   = useState(false);
  const [updatingPriority, setUpdatingPri] = useState(false);
  const [showPriorityMenu, setShowPri]    = useState(false);
  const [useMock, setUseMock]           = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  const status   = statusConfig[ticket.status];
  const priority = priorityConfig[ticket.priority];
  const StatusIcon = status.icon;
  const isClosed = ticket.status === "CLOSED" || ticket.status === "RESOLVED";

  useEffect(() => {
    setMessages([]);
    loadMessages();
    inputRef.current?.focus();
  }, [ticket.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadMessages() {
    try {
      const data = await getTicketMessages(ticket.id);
      setMessages(Array.isArray(data) ? data : []);
      setUseMock(false);
    } catch {
      setMessages(mockMessages[ticket.id] ?? []);
      setUseMock(true);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      if (useMock) {
        setMessages(prev => [...prev, {
          id: Date.now(), ticketId: ticket.id, senderId: agentId,
          message: newMessage.trim(), createdAt: new Date().toISOString(),
        }]);
      } else {
        const msg = await sendTicketMessage(ticket.id, newMessage.trim());
        setMessages(prev => [...prev, msg]);
      }
      setNewMessage("");
    } catch { alert("Failed to send message"); }
    finally { setSending(false); }
  }

  async function handleStatusChange(newStatus: string) {
    setShowStatus(false);
    setUpdating(true);
    try {
      const updated = useMock
        ? { ...ticket, status: newStatus as Ticket["status"], updatedAt: new Date().toISOString() }
        : await updateTicketStatus(ticket.id, newStatus);
      onStatusChange(updated);
    } catch { alert("Failed to update status"); }
    finally { setUpdating(false); }
  }

  async function handlePriorityChange(newPriority: string) {
    setShowPri(false);
    setUpdatingPri(true);
    try {
      const updated = useMock
        ? { ...ticket, priority: newPriority as Ticket["priority"], updatedAt: new Date().toISOString() }
        : await updateTicketPriority(ticket.id, newPriority);
      onStatusChange(updated);
    } catch { alert("Failed to update priority"); }
    finally { setUpdatingPri(false); }
  }

  // Quick reply templates
  const quickReplies = [
    "Thank you for contacting support. We are looking into this.",
    "Could you please provide more details about the issue?",
    "We have resolved this issue. Please let us know if you need further help.",
    "This has been escalated to our technical team.",
  ];

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">

      {/* ── Ticket Info Header ── */}
      <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">
        {/* Title row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-xs font-mono text-slate-400">#{ticket.id}</span>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${status.color}`}>
                <StatusIcon size={10} />
                {status.label}
              </span>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${priority.color}`}>
                {ticket.priority === "URGENT" && <Flame size={9} />}
                {priority.label}
              </span>
            </div>
            <h2 className="font-bold text-slate-800 text-base leading-snug">{ticket.subject}</h2>
          </div>

          {/* Action dropdowns */}
          <div className="flex items-center gap-2 flex-shrink-0">

            {/* Priority dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowPri(p => !p); setShowStatus(false); }}
                disabled={updatingPriority}
                className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 hover:border-amber-300 transition-colors font-semibold text-slate-600 shadow-sm"
              >
                {updatingPriority ? "Updating..." : "Set Priority"}
                <ChevronDown size={12} className={showPriorityMenu ? "rotate-180 transition-transform" : "transition-transform"} />
              </button>
              {showPriorityMenu && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-20 overflow-hidden min-w-[140px]">
                  {(["LOW", "MEDIUM", "HIGH", "URGENT"] as const).map(p => {
                    const cfg = priorityConfig[p];
                    return (
                      <button
                        key={p}
                        onClick={() => handlePriorityChange(p)}
                        className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-xs hover:bg-slate-50 transition-colors ${
                          p === ticket.priority ? "font-bold text-amber-600 bg-amber-50" : "text-slate-700"
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${cfg.color.split(" ")[0]}`} />
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Status dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowStatus(p => !p); setShowPri(false); }}
                disabled={updatingStatus}
                className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 hover:border-blue-300 transition-colors font-semibold text-slate-600 shadow-sm"
              >
                {updatingStatus ? "Updating..." : "Set Status"}
                <ChevronDown size={12} className={showStatusMenu ? "rotate-180 transition-transform" : "transition-transform"} />
              </button>
              {showStatusMenu && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-20 overflow-hidden min-w-[160px]">
                  {(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const).map(s => {
                    const cfg = statusConfig[s];
                    const Icon = cfg.icon;
                    return (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(s)}
                        className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-xs hover:bg-slate-50 transition-colors ${
                          s === ticket.status ? "font-bold text-blue-600 bg-blue-50" : "text-slate-700"
                        }`}
                      >
                        <Icon size={12} />
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-600 bg-white rounded-lg px-3 py-2.5 border border-slate-100">
          {ticket.description}
        </p>

        {/* Meta info */}
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <User size={11} />
            User #{ticket.userId}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Calendar size={11} />
            Opened {formatDate(ticket.createdAt)}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Tag size={11} />
            Updated {timeAgo(ticket.updatedAt)}
          </div>
        </div>
      </div>

      {/* ── Messages thread ── */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-slate-50/40">
        {messages.length === 0 && (
          <div className="text-center py-10 text-slate-400 text-sm">
            No messages yet. Be the first to respond.
          </div>
        )}
        {messages.map(msg => {
          const isAgent = msg.senderId === agentId;
          return (
            <div key={msg.id} className={`flex gap-2.5 ${isAgent ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                isAgent ? "bg-blue-600" : "bg-slate-300"
              }`}>
                {isAgent
                  ? <Headphones size={12} className="text-white" />
                  : <User size={12} className="text-white" />
                }
              </div>
              <div className={`max-w-[72%] flex flex-col gap-1 ${isAgent ? "items-end" : "items-start"}`}>
                <div className={`text-[10px] font-semibold px-1 ${isAgent ? "text-blue-600" : "text-slate-500"}`}>
                  {isAgent ? "You (Support)" : `User #${msg.senderId}`}
                </div>
                <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  isAgent
                    ? "bg-blue-600 text-white rounded-tr-sm shadow-sm shadow-blue-200"
                    : "bg-white text-slate-800 rounded-tl-sm border border-slate-100 shadow-sm"
                }`}>
                  {msg.message}
                </div>
                <span className="text-[10px] text-slate-400 px-1">{timeAgo(msg.createdAt)}</span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* ── Quick replies ── */}
      {!isClosed && (
        <div className="border-t border-slate-100 px-4 pt-3 pb-2 bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Quick replies</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {quickReplies.map((reply, i) => (
              <button
                key={i}
                onClick={() => setNewMessage(reply)}
                className="flex-shrink-0 text-[11px] bg-slate-50 border border-slate-200 text-slate-600 rounded-lg px-3 py-1.5 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-colors font-medium"
              >
                {reply.length > 40 ? reply.slice(0, 40) + "…" : reply}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Reply input ── */}
      {!isClosed ? (
        <form onSubmit={handleSend} className="border-t border-slate-100 p-4 flex gap-3 bg-white">
          <input
            ref={inputRef}
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            placeholder="Type your reply..."
            className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-slate-50 focus:bg-white"
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition disabled:opacity-40 flex items-center gap-2 text-sm font-semibold shadow-sm"
          >
            <Send size={14} />
            {sending ? "..." : "Reply"}
          </button>
        </form>
      ) : (
        <div className="border-t border-slate-100 p-4 text-center text-sm text-slate-400 bg-slate-50">
          Ticket is {ticket.status.toLowerCase()} — reopen it to send a reply.
          <button
            onClick={() => handleStatusChange("OPEN")}
            className="ml-2 text-blue-500 hover:underline font-medium text-sm"
          >
            Reopen
          </button>
        </div>
      )}
    </div>
  );
}
