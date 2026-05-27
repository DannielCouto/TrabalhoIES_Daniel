"use client";

import {
  CarFront,
  MapPin,
  Activity,
  ShieldCheck,
  Clock3,
} from "lucide-react";

interface SpotDetailsProps {
  spot: {
    id: number;
    occupied: boolean;
  };

  onClose: () => void;

  onReserve: () => void;
}

export default function SpotDetails({
  spot,
  onClose,
  onReserve,
}: SpotDetailsProps) {

  const available = !spot.occupied;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">

      <div className="w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden">

        {/**Header*/}
        <div className="p-8 border-b border-slate-100">

          <div className="flex items-center gap-4">

            <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CarFront size={30} />
            </div>

            <div>
              <h2 className="text-3xl font-bold text-slate-900">
                Spot {spot.displayId ?? (spot.id + 1)}
              </h2>

              <p className="text-slate-500 mt-1">
                Complete information about selected spot
              </p>
            </div>
          </div>
        </div>

        {/**Content */}
        <div className="p-8 space-y-8">

          {/**Grid*/}
          <div className="grid grid-cols-2 gap-5">

            <div className="bg-slate-50 rounded-2xl p-5">
              <p className="text-xs uppercase font-bold text-slate-400 mb-2">
                Floor
              </p>

              <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
                <MapPin size={18} />
                Floor 1
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5">
              <p className="text-xs uppercase font-bold text-slate-400 mb-2">
                Type
              </p>

              <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
                <ShieldCheck size={18} />
                Standard
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5">
              <p className="text-xs uppercase font-bold text-slate-400 mb-2">
                Status
              </p>

              <div
                className={`
                  inline-flex
                  px-3
                  py-1
                  rounded-full
                  text-sm
                  font-bold
                  ${
                    available
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }
                `}
              >
                {available ? "Available" : "Occupied"}
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5">
              <p className="text-xs uppercase font-bold text-slate-400 mb-2">
                Sensor
              </p>

                <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
                <Activity size={18} />
                sensor-p-{spot.displayId ?? (spot.id + 1)}
              </div>
            </div>
          </div>

          {/*Info box */}
          <div className="bg-blue-50 border border-blue-100 rounded-3xl p-6">

            <div className="flex items-center gap-2 mb-4">
              <Clock3 size={18} className="text-blue-600" />

              <h3 className="font-bold text-blue-900">
                Reservation Information
              </h3>
            </div>

            <ul className="space-y-2 text-sm text-blue-800">
              <li>• Reservation valid for 15 minutes</li>
              <li>• You will receive QR Code and PIN</li>
              <li>• Only one active reservation allowed</li>
              <li>• Spot becomes yellow after reservation</li>
            </ul>
          </div>
        </div>

        {/**Footer*/}
        <div className="p-6 border-t border-slate-100 flex justify-end gap-3">

          <button
            onClick={onClose}
            className="
              px-6
              py-3
              rounded-2xl
              border
              border-slate-200
              text-slate-600
              hover:bg-slate-50
              transition-all
            "
          >
            Cancel
          </button>

          <button
            onClick={onReserve}
            disabled={!available}
            className="
              px-6
              py-3
              rounded-2xl
              bg-blue-600
              text-white
              font-semibold
              hover:bg-blue-700
              transition-all
              disabled:opacity-50
            "
          >
            Reserve Spot
          </button>
        </div>
      </div>
    </div>
  );
}