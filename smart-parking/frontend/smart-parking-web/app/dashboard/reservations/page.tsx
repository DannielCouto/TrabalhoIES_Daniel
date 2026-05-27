"use client";

import { useEffect, useState } from "react";
import { 
  Plus, ShieldCheck, MapPin, Timer, CreditCard, RefreshCw, 
  History, CalendarDays, CheckCircle2, XCircle, Clock, InboxIcon
} from "lucide-react";

// Components
import ReservationForm from "@/components/reservation/ReservationForm";
import { getActiveReservation, getMyReservations } from "@/services/api";
import { Reservation } from "@/types/parking";

// API e Mocks
import { ACTIVE_RESERVATION, MOCK_RESERVATIONS } from "@/services/mock";
import { getSpots } from "@/services/api"; // Exemplo de reuso da API ainda por completar

export default function ReservationsPage() {
  const [activeRes, setActiveRes] = useState<Reservation | null>(null);
  const [history, setHistory] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState({ id: 1, role: "driver" });

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCurrentUser({ id: parsed.id ?? 1, role: parsed.role ?? "driver" });
      } catch {}
    }
    loadData();
  }, []);


  async function loadData() {
    setLoading(true);
    try {
      // const data = await getMyReservations(); later
      const [active, past] = await Promise.all([
        getActiveReservation(),
        getMyReservations()
      ]);
      setActiveRes(active);
      setHistory(past?.content ?? past ?? []);
    } catch (err) {
      console.error("Failed to fetch reservations", err);
    } finally {
      setLoading(false);
    }
  }

  const isAgent = currentUser.role === "support" || currentUser.role === "manager";

  const getStatusStyle = (status: string) => {
    switch(status) {
      case "COMPLETED": return "bg-green-50 text-green-700 border-green-100";
      case "CANCELLED": return "bg-red-50 text-red-700 border-red-100";
      default: return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 space-y-12 px-4 md:px-0">
      
      {/** Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Reservations</h1>
          <p className="text-sm md:text-base text-slate-500 font-medium">Your digital parking permits and history.</p>
        </div>
        <button 
          onClick={loadData}
          className="p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-500 transition-colors flex items-center justify-center"
        >
          <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Reserva Ativa */}
      {!isAgent && activeRes && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Current Session</h2>
            <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/30">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tighter">Reservation Active</p>
                    <h3 className="text-xl font-bold text-slate-900">{activeRes.id}</h3>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Spot</p>
                    <div className="flex items-center gap-2 font-bold text-slate-800"><MapPin size={16} className="text-blue-500" />{activeRes.spotCode}</div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Status</p>
                    <div className="flex items-center gap-2 font-bold text-green-600 uppercase text-xs">{activeRes.status}</div>
                  </div>
                </div>
              </div>
              <div className="p-6 md:p-8">
                <div className="flex flex-col sm:flex-row items-center justify-between p-4 md:p-5 bg-slate-900 rounded-2xl text-white gap-4">
                  <div className="flex items-center gap-3"><CreditCard className="text-blue-400" /><span className="text-sm font-medium">Entrance Code</span></div>
                  <span className="text-2xl font-black tracking-[0.3em] font-mono">{activeRes.accessCode}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/** Histórico de Reservas */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <History className="text-slate-400" size={20} />
          <h2 className="text-xl font-bold text-slate-900">Recent Activity</h2>
        </div>
        
        {history.length === 0 && !loading ? (
          <div className="py-12 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
            <InboxIcon size={32} className="mx-auto text-slate-300 mb-2" />
            <p className="text-slate-500 text-sm">No past reservations found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {history.map(res => (
              <div key={res.id} className="p-5 bg-white border border-slate-100 rounded-3xl hover:border-blue-200 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-bold text-slate-400">#{res.id}</p>
                    <h4 className="font-bold text-slate-900 mt-1">{res.parkName}</h4>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${res.status === 'COMPLETED' ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-500'}`}>
                    {res.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}