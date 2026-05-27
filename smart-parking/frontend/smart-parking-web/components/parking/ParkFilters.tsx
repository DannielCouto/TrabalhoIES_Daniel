"use client";

import { Filter, ChevronDown, CheckCircle2 } from "lucide-react";

interface FilterProps {
  filter: string;
  setFilter: (value: string) => void;
}

export default function ParkFilters({ filter, setFilter }: FilterProps) {
  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm">
      
      {/* Header com Badge de Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Filter size={22} />
          </div>
          <div>
            <h2 className="font-bold text-xl text-slate-900 tracking-tight">
              Spot Filters
            </h2>
            <p className="text-sm font-medium text-slate-500">
              Customize your parking view
            </p>
          </div>
        </div>
        
        {/* Badge de filtro ativo (UX Improvement) */}
        <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
          <CheckCircle2 size={14} className="text-emerald-500" />
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            {filter === 'all' ? 'Showing All' : `Filtering: ${filter}`}
          </span>
        </div>
      </div>

      {/* Grid de Seletores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Availability Select */}
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest ml-1">
            Availability Status
          </label>
          <div className="relative group">
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              className="w-full h-14 appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 px-5 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
            >
              <option value="all">All Real-time Spots</option>
              <option value="available">Available Only</option>
              <option value="occupied">Occupied Only</option>
            </select>
            <ChevronDown size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover:text-blue-500 transition-colors" />
          </div>
        </div>

        {/* Floor Select */}
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest ml-1">
            Parking Floor
          </label>
          <div className="relative group">
            <select className="w-full h-14 appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 px-5 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer">
              <option>Level 0 (Ground)</option>
              <option>Level 1</option>
              <option>Level 2</option>
            </select>
            <ChevronDown size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Type Select */}
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest ml-1">
            Spot Category
          </label>
          <div className="relative group">
            <select className="w-full h-14 appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 px-5 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer">
              <option>Standard Vehicle</option>
              <option>⚡ Electric Charging</option>
              <option>♿ PMR Accessible</option>
            </select>
            <ChevronDown size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

      </div>
    </div>
  );
}