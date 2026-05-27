"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Timer,
  CreditCard,
  Copy,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface Reservation {
  id: number;
  spaceId: number;
  amount?: string;
  startTime: string;
  expiryTime: string;
  paymentStatus?: string;
  accessCode: string;
  transactionReference?: string;
  paidAt?: string;
}

export default function PaymentSuccessPage() {
  const params = useParams();
  const router = useRouter();
  const reservationId = params.id as string;

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchReservation();
  }, []);

  const fetchReservation = async () => {
    try {
      const token = JSON.parse(localStorage.getItem("user") || "{}").token;
      const res = await fetch(
        `http://localhost:8080/reservations/${reservationId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) throw new Error("Failed to load reservation");

      const data = await res.json();
      setReservation(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const copyAccessCode = () => {
    if (reservation?.accessCode) {
      navigator.clipboard.writeText(reservation.accessCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  if (!reservation) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-3xl p-6 flex items-start gap-4">
          <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
          <div>
            <p className="font-bold text-red-900">Reservation not found</p>
            <p className="text-sm text-red-700">
              Unable to load reservation details.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pb-20 space-y-8">
      {/* Success Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100">
          <CheckCircle2 className="text-green-600" size={40} />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Payment Confirmed!
          </h1>
          <p className="text-sm md:text-base text-slate-500 font-medium">
            Your reservation is now active.
          </p>
        </div>
      </div>

      {/* Access Code - Destaque Principal */}
      <div className="bg-white rounded-[2rem] border-2 border-green-200 shadow-lg overflow-hidden">
        <div className="p-6 md:p-8 bg-gradient-to-br from-green-50 to-blue-50 border-b border-green-100">
          <p className="text-[10px] font-bold text-green-700 uppercase tracking-widest text-center mb-4">
            Your Access Code
          </p>
          <div
            onClick={copyAccessCode}
            className="bg-slate-900 rounded-2xl p-6 cursor-pointer hover:bg-slate-800 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="text-3xl md:text-4xl font-black tracking-[0.3em] font-mono text-white">
                {reservation.accessCode}
              </span>
              <button className="p-2 rounded-xl bg-slate-700 group-hover:bg-slate-600 transition-colors">
                <Copy className="text-white" size={20} />
              </button>
            </div>
          </div>
          {copied && (
            <p className="text-xs text-green-600 font-bold text-center mt-2">
              ✓ Copied to clipboard!
            </p>
          )}
        </div>

        {/* QR Code Placeholder */}
        <div className="p-6 md:p-8 bg-white text-center border-b border-slate-100">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
            Or Scan QR Code
          </p>
          <div className="inline-block p-6 bg-slate-50 rounded-2xl border-2 border-slate-200">
            <div className="w-48 h-48 bg-white border-4 border-slate-900 rounded-xl flex items-center justify-center">
              <div className="text-center space-y-2">
                <ShieldCheck size={48} className="mx-auto text-slate-400" />
                <p className="text-xs text-slate-500 font-medium">QR Code</p>
                <p className="text-[10px] text-slate-400">
                  {reservation.accessCode}
                </p>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Show this code at the gate entrance
          </p>
        </div>

        {/* Detalhes da Reserva */}
        <div className="p-6 md:p-8 bg-slate-50/50 space-y-4">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
            Reservation Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <MapPin size={18} className="text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Spot
                </p>
                <p className="font-bold text-slate-800">
                  #{reservation.spaceId}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <Timer size={18} className="text-green-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Valid Until
                </p>
                <p className="font-bold text-slate-800">
                  {new Date(reservation.expiryTime).toLocaleString("pt-PT", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <CreditCard size={18} className="text-purple-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Amount Paid
                </p>
                <p className="font-bold text-slate-800">
                  {reservation.amount ? `€${parseFloat(reservation.amount).toFixed(2)}` : "—"}
                </p>
              </div>
            </div>

            {reservation.transactionReference && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                  <ShieldCheck size={18} className="text-slate-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    Transaction
                  </p>
                  <p className="font-mono text-xs text-slate-600">
                    {reservation.transactionReference}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => router.push("/dashboard/reservations")}
          className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-colors"
        >
          View My Reservations
        </button>
        <button
          onClick={() => router.push("/dashboard/park")}
          className="flex-1 py-3 px-6 border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-2xl transition-colors"
        >
          Book Another Spot
        </button>
      </div>
    </div>
  );
}
