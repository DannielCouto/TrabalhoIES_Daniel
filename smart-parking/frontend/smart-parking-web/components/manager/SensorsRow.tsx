"use client";

import React from "react";
import { updateSensorStatus } from "@/services/api";

interface Sensor {
  id: number;
  spaceId?: number;
  status: string;
  externalId?: number;
}

interface Props {
  sensors: Sensor[];
  onStatusChange?: (sensor: Sensor) => void;
}

export default function SensorsRow({ sensors, onStatusChange }: Props) {
  if (!sensors || sensors.length === 0) return null;

  const handleToggle = async (s: Sensor) => {
    const newStatus = s.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      const updated = await updateSensorStatus(s.id, newStatus);
      onStatusChange && onStatusChange(updated as Sensor);
      // force reload so manager view reflects change immediately
      try {
        if (typeof window !== "undefined") {
          // small delay to allow state updates to propagate
          setTimeout(() => window.location.reload(), 200);
        }
      } catch (e) {
        // ignore
      }
    } catch (e) {
      console.error("Failed to update sensor status", e);
      // optimistic UI could be applied here if desired
    }
  };

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-2">Sensors</h3>
      <div className="flex flex-wrap gap-3">
        {sensors.map((s) => (
          <div key={s.id} className="p-3 border rounded-lg bg-white shadow-sm flex items-center gap-3">
            <div>
              <div className="text-sm font-medium">Sensor #{s.displayNumber ?? s.id}</div>
              <div className="text-xs text-slate-500">{s.spaceDisplay ? `Space ${s.spaceDisplay}` : s.spaceId ? `Space ${s.spaceId}` : "No space"}</div>
            </div>
            <div className="ml-4">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.status === "ACTIVE" ? "bg-green-100 text-green-800" : s.status === "FAULT" ? "bg-orange-100 text-orange-800" : "bg-slate-100 text-slate-800"}`}>
                {s.status}
              </span>
            </div>
            <div className="ml-4">
              <button onClick={() => handleToggle(s)} className="text-sm underline text-slate-600">
                {s.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
