"use client";

import { CarFront } from "lucide-react";

interface ParkingSpotProps {
  id: number;

  status: "available" | "occupied" | "reserved" | "disabled";

  floor?: number;

  type?: string;

  onClick?: () => void;
}

export default function ParkingSpot({
  id,
  status,
  floor = 1,
  type = "Standard",
  onClick,
}: ParkingSpotProps) {

  /**Cores dependendo do estado
   */
  const styles = {
    available: `
      bg-green-500
      hover:bg-green-600
      text-white
    `,

    occupied: `
      bg-red-500
      hover:bg-red-600
      text-white
    `,

    reserved: `
      bg-amber-400
      hover:bg-amber-500
      text-white
    `,

    disabled: `
      bg-slate-300
      text-white
      cursor-not-allowed
    `,
  };

  /**Texto do estado
   */
  const labels = {
    available: "Available",
    occupied: "Occupied",
    reserved: "Reserved",
    disabled: "Unavailable",
  };

  return (
    <div className="relative group">

      {/* TooLTip */}
      <div
        className="
          absolute
          -top-12
          left-1/2
          -translate-x-1/2
          opacity-0
          group-hover:opacity-100
          pointer-events-none
          transition-all
          duration-200
          z-20
        "
      >
        {/**Pra mostrar o mínimo detalhe possível */}
        <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-xl shadow-xl whitespace-nowrap">
          🚗 Spot {id} • Floor {floor} • {labels[status]}
        </div>
      </div>

      {/* Spot */}
      <button
        onClick={onClick}
        disabled={status === "occupied" || status === "disabled"}
        className={`
          h-32
          rounded-3xl
          flex
          flex-col
          items-center
          justify-center
          gap-2
          font-semibold
          shadow-sm
          transition-all
          duration-300
          hover:scale-105
          hover:shadow-lg
          active:scale-95
          ${styles[status]}
        `}
      >
        <CarFront size={24} />

        <span className="text-lg font-bold">
          {id}
        </span>

        <span className="text-[10px] uppercase tracking-wider opacity-90">
          {type}
        </span>
      </button>
    </div>
  );
}