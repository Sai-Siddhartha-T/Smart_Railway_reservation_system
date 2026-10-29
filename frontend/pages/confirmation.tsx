import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { reservationApi, Reservation } from '../lib/api';
import { CheckCircle2, Train, Calendar, User, Copy, Check, ArrowRight, Printer, Share2, ShieldCheck, AlertCircle } from 'lucide-react';

export default function ConfirmationPage() {
  const router = useRouter();
  const { code } = router.query;
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (router.isReady && code) {
      reservationApi.getByCode(code as string)
        .then((data) => {
          setReservation(data);
          setLoading(false);
        })
        .catch(() => {
          setError('Unable to load reservation details.');
          setLoading(false);
        });
    }
  }, [router.isReady, code]);

  const copyPnr = () => {
    if (reservation?.reservationCode) {
      navigator.clipboard.writeText(reservation.reservationCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-500 font-medium">Retrieving confirmed booking...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Success Badge */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Reservation Confirmed!</h1>
        <p className="text-slate-500 text-sm max-w-md mx-auto">
          Your journey has been ticketed and recorded in the railway database.
        </p>
      </div>

      {error ? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-center">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
          <p>{error}</p>
        </div>
      ) : reservation && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="gradient-header p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-blue-200 uppercase tracking-widest block mb-1">
                Booking Reference (PNR)
              </span>
              <div className="flex items-center gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono tracking-wider">
                  {reservation.reservationCode}
                </span>
                <button
                  onClick={copyPnr}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
                  title="Copy PNR"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-sm font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{reservation.status}</span>
            </div>
          </div>

          {/* Ticket Details */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
              <div>
                <span className="text-xs text-slate-400 block font-medium">Train Service</span>
                <span className="text-base font-bold text-slate-900 block mt-0.5">
                  #{reservation.train?.trainNumber} — {reservation.train?.name}
                </span>
                <span className="text-xs text-slate-500">
                  {reservation.train?.sourceStation} ➔ {reservation.train?.destinationStation}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-medium">Passenger Name</span>
                <span className="text-base font-bold text-slate-900 block mt-0.5">
                  {reservation.passengerName}
                </span>
                <span className="text-xs text-slate-500">
                  Class: <strong className="text-slate-700">{reservation.seatClass}</strong>
                </span>
              </div>
            </div>

            {/* Timing Timeline */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Departure</span>
                <span className="text-xl font-black text-slate-900">{reservation.train?.departureTime}</span>
                <span className="text-xs text-slate-600 font-medium">{reservation.train?.sourceStation}</span>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-xs text-slate-400 mb-1">{reservation.train?.duration || '4h 00m'}</span>
                <div className="w-24 sm:w-36 h-0.5 bg-slate-300 relative flex items-center justify-center">
                  <Train className="w-4 h-4 text-blue-600 bg-slate-50" />
                </div>
                <span className="text-[10px] text-emerald-600 font-semibold mt-1">Confirmed Seat</span>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-400 block">Arrival</span>
                <span className="text-xl font-black text-slate-900">{reservation.train?.arrivalTime}</span>
                <span className="text-xs text-slate-600 font-medium">{reservation.train?.destinationStation}</span>
              </div>
            </div>

            {/* Security note */}
            <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center gap-3 text-xs text-blue-900">
              <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span>
                To check live status or cancel this booking anytime, visit <strong>My Bookings</strong> or enter your PNR in <strong>PNR Lookup</strong>.
              </span>
            </div>

            {/* Action buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => window.print()}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" /> Print Ticket
                </button>
              </div>

              <div className="flex gap-3 w-full sm:w-auto">
                <Link
                  href="/history"
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm text-center flex items-center justify-center gap-2"
                >
                  View My Bookings <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

