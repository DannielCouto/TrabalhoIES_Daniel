"use client";

import React, { useEffect, useState } from "react";
import StatsCard from "@/components/dashboard/StatsCard";
import ManagerSpotCard from "@/components/manager/ManagerSpotCard";
import SpotHistoryModal from "@/components/manager/SpotHistoryModal";
import { getSpots, getSensors, getParks } from "@/services/api";
import { Car, BarChart3, MapPin, ChevronDown } from "lucide-react";

export default function ManagerClient() {
  const [spots, setSpots] = useState<any[]>([]);
  const [sensorsList, setSensorsList] = useState<any[]>([]);
  const [sensorsMap, setSensorsMap] = useState<Record<string, any>>({});
  const [sensorsById, setSensorsById] = useState<Record<string, any>>({});
  const [sensorsByExternal, setSensorsByExternal] = useState<Record<string, any>>({});
  const [parks, setParks] = useState<any[]>([]);
  const [selectedParkId, setSelectedParkId] = useState<number | null>(null);
  const [selectedSpotSpaceId, setSelectedSpotSpaceId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const sensorsByIdRef = React.useRef<Record<string, any>>({});
  const refreshAll = async () => {
    setLoading(true);
    try {
      const [sps, sns, pks] = await Promise.all([getSpots(), getSensors(), getParks()]);
      // sanitize spots: drop any placeholder/invalid spot with id === 0
      setSpots(Array.isArray(sps) ? sps.filter((s: any) => Number(s?.id) !== 0) : []);
      setSensorsList(Array.isArray(sns) ? sns : []);
      setParks(Array.isArray(pks) ? pks : []);
      if (Array.isArray(pks) && pks.length > 0 && selectedParkId == null) setSelectedParkId(pks[0].id);
      const map: Record<string, any> = {};
      const byId: Record<string, any> = {};
      const byExternal: Record<string, any> = {};
      if (Array.isArray(sns)) {
        sns.forEach((s: any) => {
          if (s.spaceId != null) map[String(s.spaceId)] = s;
          else map[String(s.id)] = s;
          byId[String(s.id)] = s;
          if (s.externalId != null) byExternal[String(s.externalId)] = s;
        });
      }
      setSensorsMap(map);
      setSensorsById(byId);
      setSensorsByExternal(byExternal);
      sensorsByIdRef.current = byId;
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let clientRef: any = null;
    refreshAll();

    (async () => {
      const client = await (await import("@/services/websocket")).connectWebSocket((data: any) => {
        setSpots((prev) => {
          if (!Array.isArray(data)) return prev;
          const prevMap: Record<string, any> = {};
          prev.forEach((p: any) => { prevMap[String(p.id)] = p; });

          const result = data.map((incoming: any) => {
            const sensor = sensorsByIdRef.current[String(incoming.sensorId)] ?? sensorsMap[String(incoming.spaceId)];
            const sensorStatus = sensor?.status;
            const sensorDown = sensorStatus && sensorStatus !== "ACTIVE";
            if (sensorDown) {
              return prevMap[String(incoming.id)] ?? incoming;
            }
            return incoming;
          });

          // filter out any invalid spot entries
          return result.filter((r: any) => Number(r?.id) !== 0);
        });
      });
      clientRef = client;
    })();

    return () => { if (clientRef && clientRef.deactivate) clientRef.deactivate(); };
  }, []);

  // Filter spots and sensors by selected park
  const spotsInPark = selectedParkId == null ? spots : spots.filter((s) => (s.parkId == null) ? true : s.parkId === selectedParkId);
  const sortedSpotsInPark = [...spotsInPark].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
  const spotsWithDisplay = sortedSpotsInPark.map((s, i) => ({ ...s, displayId: i + 1 }));
  const spotsById: Record<string, any> = {};
  spotsWithDisplay.forEach((s) => { spotsById[String(s.id)] = s; });

  // derive sensors mapped to spots via externalId -> spot.sensorId
  const sensorsMapped = sensorsList.map((s) => {
    const spot = spotsWithDisplay.find((sp) => String(sp.sensorId) === String(s.externalId));
    return { ...s, _derivedParkId: spot?.parkId ?? null, _spaceDisplay: spot?.displayId ?? null };
  });

  const sensorsInPark = selectedParkId == null ? sensorsMapped : sensorsMapped.filter((sn) => sn._derivedParkId === selectedParkId);
  const sensorsWithDisplay = sensorsInPark
    .slice()
    .sort((a, b) => (a.id ?? 0) - (b.id ?? 0))
    .map((s, i) => ({ ...s, displayNumber: i + 1, spaceDisplay: s._spaceDisplay }));

  const total = spotsWithDisplay.length;
  const occupied = spotsWithDisplay.filter(s => s.occupied).length;
  const rate = total ? Math.round((occupied / total) * 100) : 0;

  const handleSensorUpdate = (updated: any) => {
    setSensorsList((prev) => prev.map((s) => s.id === updated.id ? updated : s));
    setSensorsById((prev) => { const next = { ...prev, [String(updated.id)]: updated }; sensorsByIdRef.current = next; return next; });
    setSensorsMap((prev) => {
      const next = { ...prev };
      if (updated.spaceId != null) next[String(updated.spaceId)] = updated;
      else next[String(updated.id)] = updated;
      return next;
    });
    setSensorsByExternal((prev) => {
      // update by external id if present
      const next = { ...prev };
      if (updated.externalId != null) next[String(updated.externalId)] = updated;
      return next;
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Manager Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <StatsCard title="Total Spots" value={total} icon={Car} />
        <StatsCard title="Occupied" value={occupied} icon={MapPin} color="red" />
        <StatsCard title="Occupancy" value={`${rate}%`} icon={BarChart3} color="orange" />
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Spots</h2>
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2 shadow-sm">
            <label className="text-xs uppercase font-bold text-slate-400 block mb-1">Park</label>
            <div className="relative group">
              <select
                className="w-full h-14 appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 px-5 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                value={selectedParkId ?? undefined}
                onChange={(e) => setSelectedParkId(Number(e.target.value))}
              >
                {parks.length === 0 ? <option>Loading parks...</option> : parks.map((pk)=> <option key={pk.id} value={pk.id}>{pk.name}</option>)}
              </select>
              <ChevronDown size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover:text-blue-500 transition-colors" />
            </div>
          </div>
        </div>

        {/* Sensors are now displayed inside each spot card; updates handled by handleSensorUpdate */}

        {loading && <p className="text-sm text-slate-500">Loading spots and sensors...</p>}

        <div className="max-h-[60vh] overflow-auto pr-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {spotsWithDisplay.map((spot) => (
              <ManagerSpotCard
                key={spot.id}
                spot={spot}
                sensor={sensorsByExternal[String(spot.sensorId)]}
                sensorState={sensorsByExternal[String(spot.sensorId)]?.status}
                onSensorStatusChange={handleSensorUpdate}
                onOpenHistory={(id) => {
                  const sensor = sensorsByExternal[String(spot.sensorId)] ?? sensorsById[String(spot.sensorId)] ?? sensorsMap[String(spot.id)];
                  const spaceId = sensor?.spaceId ?? id;
                  setSelectedSpotSpaceId(Number(spaceId));
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {selectedSpotSpaceId !== null && (
        <SpotHistoryModal spaceId={selectedSpotSpaceId} onClose={() => setSelectedSpotSpaceId(null)} />
      )}
    </div>
  );
}
