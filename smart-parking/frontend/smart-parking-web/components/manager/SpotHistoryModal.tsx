"use client";

import React, { useEffect, useState } from "react";
import { getSpaceOccupancyHistory, getSensors, getSpotManualUnavailable } from "../../services/api";

interface Props {
  spaceId: number;
  onClose: () => void;
}

export default function SpotHistoryModal({ spaceId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const [sensorInfo, setSensorInfo] = useState<any | null>(null);
  const [manualUnavailable, setManualUnavailable] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await getSpaceOccupancyHistory(spaceId);
        if (!mounted) return;
        // Backend returns a Page object { content: [...] } or a plain array
        if (Array.isArray(res)) {
          setHistory(res);
        } else if (res && Array.isArray((res as any).content)) {
          setHistory((res as any).content);
        } else {
          setHistory([]);
        }
        // also try to load sensor associated with this space (if any)
        try {
          const sensors = await getSensors();
          const found = Array.isArray(sensors) ? sensors.find((s: any) => s.spaceId === spaceId || String(s.spaceId) === String(spaceId)) : null;
          setSensorInfo(found ?? null);
        } catch (e) {
          setSensorInfo(null);
        }
        // read manual unavailable flag for this space
        try {
          setManualUnavailable(getSpotManualUnavailable(spaceId));
        } catch (e) {
          setManualUnavailable(false);
        }
      } catch (e: any) {
        setError(e?.message ?? "Error loading history");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [spaceId]);

  useEffect(() => {
    const handler = (ev: StorageEvent) => {
      if (!ev.key) return;
      if (ev.key === `spot_unavailable_${spaceId}`) {
        setManualUnavailable(ev.newValue === "true");
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [spaceId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-11/12 md:w-2/3 lg:w-1/2 bg-white rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold">Spot History — #{spaceId}</h3>
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="text-slate-500">Close</button>
          </div>
        </div>

        <div className="mt-4">
          {loading && <p className="text-sm text-slate-500">Loading...</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}

          {!loading && !error && (
            <div className="max-h-72 overflow-auto mt-2">
              {history.length === 0 && <p className="text-sm text-slate-400">No history found.</p>}
              <ul className="space-y-2">
                  {history.map((h: any, idx: number) => (
                    <li key={idx} className="p-3 border rounded-md bg-gray-50">
                      <div className="text-sm text-slate-600">{new Date(h.timestamp || h.time || h.date).toLocaleString()}</div>
                      <div className="text-sm font-medium mt-1">{(h.status || h.occupied) === "OCCUPIED" || h.occupied ? "Occupied" : "Free"}</div>
                    </li>
                  ))}
              </ul>
              <div className="mt-4">
                {sensorInfo ? (
                  <div className="flex items-center gap-3">
                    <div className="text-sm text-slate-600">Sensor #{sensorInfo.id} status:</div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${sensorInfo.status === "ACTIVE" ? "bg-green-100 text-green-800" : sensorInfo.status === "FAULT" ? "bg-orange-100 text-orange-800" : "bg-slate-100 text-slate-600"}`}>
                      {sensorInfo.status}
                    </div>
                    <div className="ml-auto text-sm text-slate-500">{manualUnavailable ? "Manually unavailable" : ""}</div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">No sensor associated with this space.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
