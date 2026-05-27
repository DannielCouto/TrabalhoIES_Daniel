"use client";

import { X, ChevronDown } from "lucide-react";

export default function ReservationForm({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Chamar API de POST /reservations
    onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-slate-900">New Booking</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Select Park</label>
            <div className="relative group mt-2">
              <select className="w-full h-14 appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 px-5 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer">
                <option>Central Park Parking</option>
                <option>University Garage</option>
              </select>
              <ChevronDown size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
            <p className="text-xs text-blue-700 font-medium leading-relaxed">
              * The reservation guarantees your spot for 15 minutes prior to arrival. 
              The PIN will be active once you reach the gate.
            </p>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-blue-700 transition shadow-lg shadow-blue-100"
          >
            Confirm & Pay
          </button>
        </form>
      </div>
    </div>
  );
}