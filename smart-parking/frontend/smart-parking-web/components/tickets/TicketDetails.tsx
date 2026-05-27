import { useEffect, useRef, useState } from "react";
import { Ticket, TicketMessage } from "@/types/ticket";
import {
  ArrowLeft, Send, Clock, CheckCircle2, AlertCircle, XCircle,
  ChevronDown, User, Headphones, X, ShieldCheck
} from "lucide-react";
import { getTicketMessages, sendTicketMessage, updateTicketStatus } from "@/services/api";
import { mockMessages } from "@/services/mock";

// Configurações de status trazidas da branch do colega
const statusConfig = {
  OPEN:         { label: "Open",        color: "bg-blue-100 text-blue-700",   icon: AlertCircle },
  IN_PROGRESS: { label: "In Progress", color: "bg-amber-100 text-amber-700", icon: Clock },
  RESOLVED:    { label: "Resolved",    color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  CLOSED:      { label: "Closed",      color: "bg-slate-100 text-slate-500", icon: XCircle },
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

interface TicketDetailsProps {
  ticket: Ticket;
  currentUserId: number;
  isAgent: boolean;
  onClose: () => void; // Unindo o onBack com onClose
  onStatusChange: (ticket: Ticket) => void;
}

export default function TicketDetails({ ticket, currentUserId, isAgent, onClose, onStatusChange }: TicketDetailsProps) {
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [useMock, setUseMock] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { loadMessages(); }, [ticket.id]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function loadMessages() {
    try {
      const data = await getTicketMessages(ticket.id);
      setMessages(Array.isArray(data) ? data : []);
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
        const mock: TicketMessage = {
          id: Date.now(), ticketId: ticket.id, senderId: currentUserId,
          message: newMessage.trim(), createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, mock]);
      } else {
        const msg = await sendTicketMessage(ticket.id, newMessage.trim());
        setMessages((prev) => [...prev, msg]);
      }
      setNewMessage("");
    } finally { setSending(false); }
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl h-[80vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-4">
        
        {/* Header */}
        <div className="relative p-8 bg-slate-900 text-white">
          <button onClick={onClose} className="absolute top-6 right-6 text-white/50 hover:text-white">
            <X size={24} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Ticket #{ticket.id}</h2>
              <p className="text-blue-400 text-xs font-bold uppercase">{ticket.status}</p>
            </div>
          </div>
        </div>

        {/* CHat/Messages */}
        <div className="flex-1 overflow-y-auto p-8 space-y-4 bg-slate-50">
          <div className="mb-6">
             <h3 className="text-2xl font-black text-slate-900">{ticket.subject}</h3>
             <p className="text-slate-500">{ticket.description}</p>
          </div>

          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-2.5 ${msg.senderId === currentUserId ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`rounded-2xl px-4 py-2.5 text-sm ${
                msg.senderId === currentUserId ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-800"
              }`}>
                {msg.message}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-6 border-t border-slate-100 bg-white flex gap-3">
          <input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button type="submit" disabled={sending} className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold">
            {sending ? "..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}