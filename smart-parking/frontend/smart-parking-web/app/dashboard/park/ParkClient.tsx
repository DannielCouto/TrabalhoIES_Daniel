"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSensors, getSpotManualUnavailable, createReservation } from "@/services/api";
import { Car, CheckCircle, XCircle, Activity, ChevronDown } from "lucide-react";
import StatsCard from "@/components/dashboard/StatsCard";
import ParkingSpot from "@/components/parking/ParkingSpot";
import ParkFilters from "@/components/parking/ParkFilters";
import SpotDetails from "@/components/parking/SpotDetails";
import ReservationModal from "@/components/parking/ReservationModal";

type Spot = { id: number; occupied: boolean };

export default function ParkClient() {
  const router = useRouter();
  const [spots, setSpots] = useState<Spot[]>([]);
  const [parks, setParks] = useState<any[]>([]);
  const [selectedParkId, setSelectedParkId] = useState<number | null>(null);
  const [sensorsMap, setSensorsMap] = useState<Record<string, any>>({});
  const [sensorsList, setSensorsList] = useState<any[]>([]);
  const [sensorsByExternal, setSensorsByExternal] = useState<Record<string, any>>({});
  const [manualTick, setManualTick] = useState(0);
  const [connected, setConnected] = useState(false);
  const [fullAlert, setFullAlert] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [filter, setFilter] = useState("all");
  const [openReservation, setOpenReservation] = useState(false);
  const [reserving, setReserving] = useState(false);

  useEffect(() => {
    let mounted = true;
    let clientRef: any = null;
    (async () => {
      const client = await (await import("@/services/websocket")).connectWebSocket((data: any) => {
        if (!mounted) return;
        // filter out any invalid placeholder spot with id 0
        const sanitized = Array.isArray(data) ? data.filter((s: any) => Number(s?.id) !== 0) : data;
        setSpots(sanitized);
        setConnected(true);
      });
      clientRef = client;
    })();
    return () => { mounted = false; if (clientRef && clientRef.deactivate) clientRef.deactivate(); };
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadParks() {
      try {
        const p = await (await import("@/services/api")).getParks();
        if (!mounted) return;
        setParks(p);
        // Do not auto-select a park — keep null so "All Parks" is the default view
      } catch (e) {
        console.error("Failed to load parks", e);
      }
    }
    loadParks();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadSensors() {
      try {
        const sensors = await getSensors();
        if (!mounted) return;
        const map: Record<string, any> = {};
        const byExternal: Record<string, any> = {};
        setSensorsList(Array.isArray(sensors) ? sensors : []);
        if (Array.isArray(sensors)) {
          sensors.forEach((s: any) => {
            if (s.spaceId != null) map[String(s.spaceId)] = s;
            else map[String(s.id)] = s;
            if (s.externalId != null) byExternal[String(s.externalId)] = s;
          });
        }
        setSensorsMap(map);
        setSensorsByExternal(byExternal);
      } catch (e) {
        console.error("Failed to load sensors", e);
      }
    }
    loadSensors();
    const storageHandler = (ev: StorageEvent) => {
      if (!ev.key) return;
      if (ev.key.startsWith("spot_unavailable_")) {
        setManualTick((t) => t + 1);
      }
    };

    const spotUpdateHandler = (ev: Event) => {
      try {
        const detail = (ev as CustomEvent).detail;
        if (!detail) return;
        setManualTick((t) => t + 1);
      } catch (e) {}
    };

    const sensorHandler = (ev: Event) => {
      try {
        const detail = (ev as CustomEvent).detail;
        if (!detail) return;
        const key = detail.spaceId != null ? String(detail.spaceId) : String(detail.id);
        setSensorsMap((prev) => ({ ...prev, [key]: detail }));
        setSensorsList((prev) => {
          const idx = prev.findIndex((p: any) => p.id === detail.id);
          if (idx === -1) return [...prev, detail];
          const copy = [...prev]; copy[idx] = detail; return copy;
        });
        if (detail.externalId != null) setSensorsByExternal((prev) => ({ ...prev, [String(detail.externalId)]: detail }));
      } catch (e) {
      }
    };

    window.addEventListener("storage", storageHandler);
    window.addEventListener("spot:update", spotUpdateHandler as EventListener);
    window.addEventListener("sensor:update", sensorHandler as EventListener);
    return () => {
      window.removeEventListener("storage", storageHandler);
      window.removeEventListener("spot:update", spotUpdateHandler as EventListener);
      window.removeEventListener("sensor:update", sensorHandler as EventListener);
    };
  }, []);

  useEffect(() => {
    if (spots.length > 0 && spots.every((s) => s.occupied)) setFullAlert(true);
    else setFullAlert(false);
  }, [spots]);

  const filteredSpots = spots.filter((spot) => {
    if (selectedParkId != null && (spot as any).parkId != null) {
      if ((spot as any).parkId !== selectedParkId) return false;
    }
    if (filter === "available") return !spot.occupied;
    if (filter === "occupied") return spot.occupied;
    return true;
  });

  const sortedFilteredSpots = [...filteredSpots].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
  const spotsWithDisplay = sortedFilteredSpots.map((s, i) => ({ ...s, displayId: i + 1 }));

  const total = spotsWithDisplay.length;
  const free = spotsWithDisplay.filter((s) => !s.occupied).length;
  const occupied = total - free;
  const occupancyPct = total > 0 ? Math.round((occupied / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-6">
        <div>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-800">Find Your Parking Spot</h1>
          </div>
          <p className="text-slate-500 mt-2 text-lg">Real-time parking availability</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 xl:items-center">
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
              <label className="text-xs uppercase font-bold text-slate-400 block mb-1">Park</label>
              <div className="relative group">
                <select
                  value={selectedParkId ?? ""}
                  onChange={(e) => setSelectedParkId(e.target.value === "" ? null : Number(e.target.value))}
                  className="w-full h-14 appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 px-5 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                >
                  <option value="">All Parks</option>
                  {parks.map((pk) => (
                    <option key={pk.id} value={pk.id}>{pk.name}</option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover:text-blue-500 transition-colors" />
              </div>
            </div>
        </div>
      </div>

      {fullAlert && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
          <div>
            <p className="font-semibold text-red-800">No spots available</p>
            <p className="text-sm text-red-600">Whole spots are busy. You will be notified when a spot turns available</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatsCard title="Total Spots" value={total} subtitle="Parking capacity" icon={Car} color="blue" />
        <StatsCard title="Available" value={free} subtitle="Ready to use" icon={CheckCircle} color="green" />
        <StatsCard title="Occupied" value={occupied} subtitle="Currently busy" icon={XCircle} color="red" />
        <StatsCard title="Occupancy" value={`${occupancyPct}%`} subtitle="Live usage" icon={Activity} color="orange" />
      </div>

      <ParkFilters filter={filter} setFilter={setFilter} />

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-700">Spot Map</h2>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-green-500" />Available</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-red-400" />Busy</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-orange-400" />Reserved</div>
          </div>
        </div>

        <div className="max-h-[60vh] overflow-auto pr-2">
          {spots.length === 0 ? (
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {Array.from({ length: 100 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-lg bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8 gap-4">
              {spotsWithDisplay.map((spot) => {
                const sensor = sensorsByExternal[String(spot.sensorId)];
                const sensorDown = sensor ? String(sensor.status).toLowerCase() !== "active" : false;
                const manualUnavailable = getSpotManualUnavailable(Number(spot.id));
                const disabled = sensorDown || manualUnavailable;
                const status = disabled ? "disabled" : spot.occupied ? "occupied" : "available";

                return (
                  <ParkingSpot
                    key={spot.id}
                    id={spot.displayId ?? (spot.id + 1)}
                    status={status}
                    onClick={() => { if (!spot.occupied && !disabled) setSelectedSpot(spot); }}
                  />
                );
              })}
            </div>
          )}
        </div>

        {selectedSpot && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
            <div>
              <p className="font-semibold text-blue-900">Spot {selectedSpot.displayId ?? (selectedSpot.id + 1)} selected</p>
              <p className="text-sm text-blue-600"> Confirm pressing in reservation button</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setSelectedSpot(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={() => setOpenReservation(true)} className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium">Reserve</button>
            </div>
          </div>
        )}
      </div>

      {selectedSpot && (<SpotDetails spot={selectedSpot} onClose={() => setSelectedSpot(null)} onReserve={() => setOpenReservation(true)} />)}

      {selectedSpot && openReservation && (
        <ReservationModal
          spotId={selectedSpot.displayId ?? (selectedSpot.id + 1)}
          onClose={() => setOpenReservation(false)}
          onConfirm={async () => {
            const currentState = spots.find((s) => s.id === selectedSpot.id);
            if (currentState?.occupied) {
              alert("This spot is no longer available.");
              setOpenReservation(false);
              setSelectedSpot(null);
              return;
            }
            const sensor = sensorsByExternal[String((selectedSpot as any).sensorId)];
            const spaceId: number = sensor?.spaceId ?? selectedSpot.id;
            setReserving(true);
            try {
              const reservation = await createReservation(spaceId);
              setOpenReservation(false);
              setSelectedSpot(null);
              router.push(`/reservations/${reservation.id}/success`);
            } catch (err: any) {
              console.error("Reservation failed — spaceId:", spaceId, "error:", err);
              alert("Could not create reservation. The spot may no longer be available.");
              setOpenReservation(false);
            } finally {
              setReserving(false);
            }
          }}
        />
      )}
    </div>
  );
}
