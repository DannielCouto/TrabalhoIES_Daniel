"use client";

import { CheckCircle2 } from "lucide-react";

interface Props {
  spotId: number;

  onClose: () => void;

  onConfirm: () => void;
}

export default function ReservationModal({
  spotId,
  onClose,
  onConfirm,
}: Props) {

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">

      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-8">

        <div className="flex flex-col items-center text-center">

          <div className="w-20 h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-5">
            <CheckCircle2 size={40} />
          </div>

          <h2 className="text-2xl font-bold text-slate-900">
            Confirm Reservation
          </h2>

          <p className="text-slate-500 mt-3 leading-relaxed">
            You are about to reserve
            <span className="font-bold text-slate-900">
              {" "}Spot {spotId}
            </span>.
          </p>

          <div className="w-full bg-slate-50 rounded-2xl p-4 mt-6 text-left">
            <p className="text-sm text-slate-600">
              Reservation expires after <strong>15 minutes</strong>.
            </p>
          </div>

          <div className="flex gap-3 w-full mt-8">

            <button
              onClick={onClose}
              className="
                flex-1
                py-3
                rounded-2xl
                border
                border-slate-200
                text-slate-700
                hover:bg-slate-50
              "
            >
              Cancel
            </button>

            <button
              onClick={onConfirm}
              className="
                flex-1
                py-3
                rounded-2xl
                bg-blue-600
                text-white
                hover:bg-blue-700
                font-semibold
              "
            >
              Confirm
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}