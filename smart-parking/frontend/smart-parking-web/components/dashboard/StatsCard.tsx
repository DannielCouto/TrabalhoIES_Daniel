"use client";

import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: "blue" | "green" | "red" | "orange";
}

/**Card reutilizável para métricas do parque. Later os valores virão da backend: total spots, occupied spots, available spots e occupancy rate*/
export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "blue",
}: StatsCardProps) {

  const colors = {
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-700",
      icon: "text-blue-600",
    },

    green: {
      bg: "bg-green-50",
      text: "text-green-700",
      icon: "text-green-600",
    },

    red: {
      bg: "bg-red-50",
      text: "text-red-700",
      icon: "text-red-600",
    },

    orange: {
      bg: "bg-orange-50",
      text: "text-orange-700",
      icon: "text-orange-600",
    },
  };

  const selected = colors[color];

  return (
    <div
      className={`
        rounded-3xl
        border
        border-slate-200
        bg-white
        p-7
        shadow-sm
        hover:shadow-lg
        hover:-translate-y-1
        duration-300
      `}
    >
      {/* Top */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </p>

          <h2 className={`text-5xl font-black mt-4 tracking-tight ${selected.text}`}>
            {value}
          </h2>

          {subtitle && (
            <p className="text-sm text-slate-400 mt-1">
              {subtitle}
            </p>
          )}
        </div>

        {/* Ícone */}
        <div
          className={`
            w-16
            h-16
            rounded-xl
            flex
            items-center
            justify-center
            ${selected.bg}
          `}
        >
          <Icon className={selected.icon} size={28} />
        </div>
      </div>
    </div>
  );
}