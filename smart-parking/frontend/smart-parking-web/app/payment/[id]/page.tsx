"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CreditCard,
  ShieldCheck,
  Timer,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
  Euro,
} from "lucide-react";

interface Reservation {
  id: number;
  spaceId: number;
  amount: string;
  startTime: string;
  expiryTime: string;
  paymentStatus: string;
  accessCode: string;
}

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const reservationId = params.id as string;

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");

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

      if (!res.ok) throw new Error("Erro ao carregar reserva");

      const data = await res.json();

      if (data.paymentStatus === "PAID") {
        router.push(`/reservations/${reservationId}/success`);
        return;
      }

      setReservation(data);
      setLoading(false);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setError("");

    try {
      const token = JSON.parse(localStorage.getItem("user") || "{}").token;
      const res = await fetch(
        `http://localhost:8080/reservations/${reservationId}/payment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            cardNumber: cardNumber.replace(/\s/g, ""),
            cardHolderName: cardHolder,
            expiryDate,
            cvv,
          }),
        },
      );

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Pagamento falhou");
      }

      router.push(`/reservations/${reservationId}/success`);
    } catch (err: any) {
      setError(err.message);
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  if (error && !reservation) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-3xl p-6 flex items-start gap-4">
          <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
          <div>
            <p className="font-bold text-red-900">Erro</p>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!reservation) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 pb-20 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Payment Required
        </h1>
        <p className="text-sm md:text-base text-slate-500 font-medium">
          Complete your reservation with secure payment.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Resumo */}
        <div className="lg:col-span-5 space-y-6">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">
            Order Summary
          </h2>

          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/30">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tighter">
                    Reservation
                  </p>
                  <h3 className="text-xl font-bold text-slate-900">
                    #{reservation.id}
                  </h3>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="text-slate-400" />
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">
                      Spot
                    </p>
                    <p className="font-bold text-slate-800">
                      #{reservation.spaceId}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Timer size={16} className="text-slate-400" />
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">
                      Duration
                    </p>
                    <p className="text-sm font-medium text-slate-600">
                      {new Date(reservation.startTime).toLocaleString("pt-PT", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" → "}
                      {new Date(reservation.expiryTime).toLocaleString(
                        "pt-PT",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 md:p-8 bg-slate-900 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Euro size={20} className="text-blue-400" />
                  <span className="text-sm font-medium">Total Amount</span>
                </div>
                <span className="text-3xl font-black">
                  €{parseFloat(reservation.amount).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Formulário */}
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">
            Payment Details
          </h2>

          <form
            onSubmit={handlePayment}
            className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6 md:p-8 space-y-6"
          >
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            {/* Número do Cartão */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Card Number
              </label>
              <div className="relative">
                <CreditCard
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={20}
                />
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, "");
                    if (value.length <= 16 && /^\d*$/.test(value)) {
                      const formatted =
                        value.match(/.{1,4}/g)?.join(" ") || value;
                      setCardNumber(formatted);
                    }
                  }}
                  placeholder="1234 5678 9012 3456"
                  className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-2xl font-mono text-lg focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
            </div>

            {/* Nome */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Cardholder Name
              </label>
              <input
                type="text"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                placeholder="JOÃO FERREIRA"
                className="w-full px-4 py-3 border border-slate-200 rounded-2xl uppercase focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Data */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Expiry
                </label>
                <input
                  type="text"
                  value={expiryDate}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, "");
                    if (value.length >= 2) {
                      value = value.slice(0, 2) + "/" + value.slice(2, 4);
                    }
                    if (value.length <= 5) {
                      setExpiryDate(value);
                    }
                  }}
                  placeholder="12/26"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl font-mono focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              {/* CVV */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  CVV
                </label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    if (value.length <= 3) {
                      setCvv(value);
                    }
                  }}
                  placeholder="123"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl font-mono focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  maxLength={3}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold rounded-2xl transition-colors flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle2 size={20} />
                  Pay €{parseFloat(reservation.amount).toFixed(2)}
                </>
              )}
            </button>

            <p className="text-xs text-center text-slate-500 flex items-center justify-center gap-2">
              <ShieldCheck size={14} className="text-green-600" />
              Secure payment. Card details are not stored.
            </p>
          </form>

          {/* Cartões de teste */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold text-slate-600 mb-3 flex items-center gap-2">
              <CreditCard size={14} />
              Test Cards (Development Mode)
            </p>
            <div className="space-y-2 text-xs text-slate-600">
              <p>
                •{" "}
                <code className="bg-white px-2 py-1 rounded font-mono">
                  4532 0151 1283 0366
                </code>{" "}
                - Valid
              </p>
              <p>
                •{" "}
                <code className="bg-white px-2 py-1 rounded font-mono">
                  4111 1111 1111 1111
                </code>{" "}
                - Valid
              </p>
              <p className="text-slate-500">• Any future date + 3-digit CVV</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
