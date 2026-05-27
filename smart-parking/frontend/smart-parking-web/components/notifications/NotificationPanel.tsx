"use client";

import { useEffect, useRef, useState } from "react";
import { AppNotification } from "@/types/notification";
import {
  Bell, X, CheckCheck, MapPin, Radio,
  Ticket, Calendar, Info, AlertTriangle
} from "lucide-react";
import {
  getNotifications, markNotificationRead, markAllNotificationsRead
} from "@/services/api";
import { mockNotifications } from "@/services/mock";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const typeConfig: Record<string, { icon: any; color: string; bg: string; label: string }> = {
  SPOT_AVAILABLE:       { icon: MapPin,        color: "text-green-600",  bg: "bg-green-50",  label: "Spot Available" },
  SENSOR_OFFLINE:       { icon: Radio,         color: "text-red-600",    bg: "bg-red-50",    label: "Sensor Alert" },
  RESERVATION_CREATED:  { icon: Calendar,      color: "text-blue-600",   bg: "bg-blue-50",   label: "Reservation" },
  RESERVATION_EXPIRING: { icon: AlertTriangle, color: "text-amber-600",  bg: "bg-amber-50",  label: "Expiring Soon" },
  RESERVATION_CANCELLED:{ icon: X,             color: "text-slate-500",  bg: "bg-slate-50",  label: "Cancelled" },
  TICKET_OPENED:        { icon: Ticket,        color: "text-purple-600", bg: "bg-purple-50", label: "New Ticket" },
  TICKET_UPDATED:       { icon: Ticket,        color: "text-purple-600", bg: "bg-purple-50", label: "Ticket Update" },
  TICKET_RESOLVED:      { icon: CheckCheck,    color: "text-green-600",  bg: "bg-green-50",  label: "Ticket Resolved" },
  SYSTEM:               { icon: Info,          color: "text-slate-600",  bg: "bg-slate-50",  label: "System" },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

interface Props { userId: number; userRole?: string; }

export default function NotificationPanel({ userId, userRole }: Props) {
  const [open, setOpen]                     = useState(false);
  const [notifications, setNotifications]   = useState<AppNotification[]>([]);
  const [useMock, setUseMock]               = useState(false);
  const [wsConnected, setWsConnected]       = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const visibleNotifications = userRole === "manager"
    ? notifications
    : notifications.filter(n => n.type !== "SENSOR_OFFLINE");

  const unread = visibleNotifications.filter(n => !n.isRead).length;

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Load on mount
  useEffect(() => { load(); }, []);

  // WebSocket — only connect when we have a real userId
  useEffect(() => {
    if (!userId || userId <= 0) return;

    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      reconnectDelay: 5000,
      onConnect: () => {
        setWsConnected(true);
        client.subscribe(`/topic/notifications/${userId}`, (msg) => {
          try {
            const newNotif: AppNotification = JSON.parse(msg.body);
            setNotifications(prev => [newNotif, ...prev]);
            const ticketTypes = ["TICKET_OPENED", "TICKET_UPDATED", "TICKET_RESOLVED"];
            if (ticketTypes.includes(newNotif.type)) {
              window.dispatchEvent(new CustomEvent("ticket:update"));
            }
          } catch { /* ignore malformed messages */ }
        });
      },
      onDisconnect: () => setWsConnected(false),
    });

    client.activate();
    return () => { client.deactivate(); };
  }, [userId]);

  async function load() {
    try {
      const data = await getNotifications();
      const list = data?.content ?? data ?? [];
      setNotifications(Array.isArray(list) ? list : []);
      setUseMock(false);
    } catch {
      setNotifications(mockNotifications);
      setUseMock(true);
    }
  }

  async function handleMarkRead(id: number) {
    if (useMock) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      return;
    }
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch { /* silent */ }
  }

  async function handleMarkAllRead() {
    if (useMock) {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      return;
    }
    try {
      await markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch { /* silent */ }
  }

  return (
    <div ref={panelRef} className="relative">

      {/* Bell button */}
      <button
        onClick={() => setOpen(p => !p)}
        className="relative w-10 h-10 rounded-xl hover:bg-slate-50 flex items-center justify-center transition-all group"
        aria-label="Notifications"
      >
        <Bell size={20} className={`transition-colors ${open ? "text-blue-600" : "text-slate-500 group-hover:text-blue-600"}`} />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-0.5 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-[9px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2">
              <Bell size={15} className="text-slate-600" />
              <span className="font-bold text-slate-800 text-sm">Notifications</span>
              {unread > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] font-bold">
                  {unread} new
                </span>
              )}
              {/* Live indicator dot */}
              <span
                title={wsConnected ? "Live updates active" : "Offline mode"}
                className={`w-1.5 h-1.5 rounded-full ml-1 ${wsConnected ? "bg-green-500" : "bg-slate-300"}`}
              />
            </div>
            {unread > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-[11px] text-blue-600 hover:underline font-semibold flex items-center gap-1"
              >
                <CheckCheck size={11} />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[420px] overflow-y-auto">
            {visibleNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <Bell size={28} className="mb-2 opacity-30" />
                <p className="text-sm font-medium">No notifications yet</p>
              </div>
            ) : (
              visibleNotifications.map(n => {
                const cfg  = typeConfig[n.type] ?? typeConfig.SYSTEM;
                const Icon = cfg.icon;
                return (
                  <div
                    key={n.id}
                    onClick={() => !n.isRead && handleMarkRead(n.id)}
                    className={`flex gap-3 px-4 py-3.5 border-b border-slate-50 transition-colors cursor-pointer ${
                      n.isRead ? "bg-white hover:bg-slate-50/50" : "bg-blue-50/40 hover:bg-blue-50"
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                      <Icon size={14} className={cfg.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className={`text-[10px] font-bold uppercase tracking-wide ${cfg.color}`}>
                          {cfg.label}
                        </span>
                        <span className="text-[10px] text-slate-400 flex-shrink-0">
                          {timeAgo(n.createdAt)}
                        </span>
                      </div>
                      <p className={`text-xs leading-snug ${n.isRead ? "text-slate-500" : "text-slate-800 font-medium"}`}>
                        {n.message}
                      </p>
                      {!n.isRead && (
                        <p className="text-[10px] text-blue-500 mt-1 font-medium">Click to mark as read</p>
                      )}
                    </div>
                    {!n.isRead && (
                      <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Demo mode footer */}
          {useMock && (
            <div className="px-4 py-2 bg-amber-50 border-t border-amber-100 flex items-center gap-1.5 text-[10px] text-amber-600">
              <AlertTriangle size={10} />
              Demo mode — backend offline
            </div>
          )}
        </div>
      )}
    </div>
  );
}
