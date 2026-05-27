"use client";

import React, { useEffect, useState } from "react";
import { getSpotManualUnavailable, setSpotManualUnavailable, updateSensorStatus } from "@/services/api";

interface Props {
  spot: any;
  sensor?: any;
  sensorState?: string;
  onOpenHistory?: (spotId: number) => void;
  onSensorStatusChange?: (sensor: any) => void;
}

export default function ManagerSpotCard({ spot, sensor, sensorState, onOpenHistory, onSensorStatusChange }: Props) {
  const occupied = !!spot.occupied;

  const sensorLabel = sensorState ? String(sensorState).toLowerCase() : "unknown";
  const sensorDown = sensorState ? String(sensorState).toLowerCase() !== "active" : false;
  const [manualUnavailable, setManualUnavailable] = useState(false);
  const [marking, setMarking] = useState(false);
  const [sensorUpdating, setSensorUpdating] = useState(false);

  useEffect(() => {
    // read manual flag from localStorage
    try {
      const v = getSpotManualUnavailable(Number(sensor?.spaceId ?? spot.id ?? spot.spaceId));
      setManualUnavailable(!!v);
    } catch (e) {
      setManualUnavailable(false);
    }

    const handler = (ev: StorageEvent) => {
      if (!ev.key) return;
      if (ev.key.startsWith("spot_unavailable_")) {
        const id = ev.key.replace("spot_unavailable_", "");
        const spaceId = String(sensor?.spaceId ?? spot.id ?? spot.spaceId);
        if (id === spaceId) setManualUnavailable(ev.newValue === "true");
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [sensor, spot]);

  const sensorDownOrManual = sensorDown || manualUnavailable;
  const bg = sensorDownOrManual ? "bg-slate-100" : occupied ? "bg-red-50" : "bg-green-50";

  return (
    <div className={`p-4 rounded-xl border border-slate-200 bg-white shadow-sm`}> 
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">Spot #{spot.displayId ?? spot.id ?? spot.name}</p>
          <h3 className={`text-xl font-bold ${sensorDownOrManual ? "text-slate-600" : occupied ? "text-red-700" : "text-green-700"}`}>
            {sensorDownOrManual ? "Unavailable" : occupied ? "Occupied" : "Available"}
          </h3>
          <p className="text-xs text-slate-400 mt-1">Sensor: <span className="capitalize">{sensorLabel}</span></p>
          {sensor && sensor.spaceId && (
            <p className="text-xs text-slate-400 mt-1">Space: {sensor.spaceId}</p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className={`px-3 py-1 rounded-lg text-sm font-medium ${sensorDownOrManual ? "bg-slate-100 text-slate-600" : occupied ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
            {sensorDownOrManual ? "Unavailable" : occupied ? "Occupied" : "Free"}
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              onClick={async () => {
                if (sensor && sensor.status && String(sensor.status).toUpperCase() !== "ACTIVE" && !manualUnavailable) {
                  alert("Sensor is down — spot remains unavailable until sensor is active.");
                  return;
                }
                setMarking(true);
                try {
                  const spaceId = Number(sensor?.spaceId ?? spot.id ?? spot.spaceId);
                  const next = !manualUnavailable;
                  const ok = setSpotManualUnavailable(spaceId, next);
                  if (ok) setManualUnavailable(next);
                } catch (e) {
                  console.error(e);
                  alert("Failed to update manual unavailable flag");
                } finally {
                  setMarking(false);
                }
              }}
              disabled={marking || (sensor && sensor.status && String(sensor.status).toUpperCase() !== "ACTIVE" && !manualUnavailable)}
              className="px-3 py-1 rounded-lg bg-red-600 text-white text-sm disabled:opacity-50"
            >
              {marking ? "Updating..." : manualUnavailable ? "Undo unavailable" : "Mark unavailable"}
            </button>

            {sensor && (
              <div className="p-3 border rounded-lg bg-white shadow-sm flex items-center gap-3 mt-2">
                <div>
                  <div className="text-sm font-medium">Sensor #{sensor.displayNumber ?? sensor.id}</div>
                  <div className="text-xs text-slate-500">{sensor.spaceDisplay ? `Space ${sensor.spaceDisplay}` : sensor.spaceId ? `Space ${sensor.spaceId}` : "No space"}</div>
                </div>
                <div className="ml-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${sensor.status === "ACTIVE" ? "bg-green-100 text-green-800" : sensor.status === "FAULT" ? "bg-orange-100 text-orange-800" : "bg-slate-100 text-slate-800"}`}>
                    {sensor.status}
                  </span>
                </div>
                <div className="ml-4">
                  <button
                    onClick={async () => {
                      const newStatus = sensor.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
                      setSensorUpdating(true);
                      try {
                        const updated = await updateSensorStatus(sensor.id, newStatus);
                        // notify parent to update sensor lists/state
                        if (typeof onSensorStatusChange === "function") onSensorStatusChange(updated);
                        else {
                          // fallback: reload
                          try { if (typeof window !== "undefined") setTimeout(() => window.location.reload(), 200); } catch (e) {}
                        }
                      } catch (e) {
                        console.error("Failed to update sensor status", e);
                        alert("Failed to update sensor status");
                      } finally {
                        setSensorUpdating(false);
                      }
                    }}
                    disabled={sensorUpdating}
                    className="text-sm underline text-slate-600"
                  >
                    {sensor.status === "ACTIVE" ? (sensorUpdating ? "Updating..." : "Deactivate") : (sensorUpdating ? "Updating..." : "Activate")}
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={() => onOpenHistory && onOpenHistory(Number(spot.id))}
              className="text-xs text-slate-600 underline"
            >
              View history
            </button>
          
          </div>
        </div>
      </div>
    </div>
  );
}
