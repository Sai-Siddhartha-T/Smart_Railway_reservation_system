import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { reservationApi, Reservation } from '../lib/api';
import { Search, Train, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function LookupPage() {
  const router = useRouter();
  const [pnr, setPnr] = useState('');
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pnr.trim()) return;
    setLoading(true);
    setError(null);
    setReservation(null);

    try {
      const data = await reservationApi.getByCode(pnr.trim().toUpperCase());
      setReservation(data);
    } catch (err: any) {
      setError(`No booking found matching PNR code "${pnr}". Please verify your ticket reference.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">PNR Status Enquiry</h1>
        <p className="text-slate-500 text-sm">
          Enter your 10-character booking reference code (e.g. PNR-12345678) to track live reservation and coach details.
        </p>
      </div>

      {/* Input Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              required
              value={pnr}
              onChange={(e) => setPnr(e.target.value)}
              placeholder="Enter PNR Reference Code..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono font-bold uppercase text-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Track Status</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Result Display */}
      {error && (
        <div className="p-6 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <h4 className="font-semibold">Search Notice</h4>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {reservation && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-mono">PNR CODE</span>
              <h3 className="text-2xl font-bold font-mono tracking-wider">{reservation.reservationCode}</h3>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              reservation.status === 'CONFIRMED' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
            }`}>
              {reservation.status}
            </span>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-slate-100 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Passenger</span>
                <span className="font-bold text-slate-900">{reservation.passengerName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Class</span>
                <span className="font-bold text-slate-900">{reservation.seatClass}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Booked At</span>
                <span className="font-bold text-slate-900">
                  {reservation.createdAt ? new Date(reservation.createdAt).toLocaleDateString() : 'Confirmed'}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 flex items-center justify-between text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Train</span>
                <span className="font-bold text-slate-900">#{reservation.train?.trainNumber} - {reservation.train?.name}</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 block">Route</span>
                <span className="font-semibold text-slate-800">{reservation.train?.sourceStation} ➔ {reservation.train?.destinationStation}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Link
                href={`/confirmation?code=${reservation.reservationCode}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View Full E-Ticket <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

