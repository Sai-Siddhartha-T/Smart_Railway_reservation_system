import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { trainApi, reservationApi, Train } from '../lib/api';
import { Train as TrainIcon, User, CreditCard, ShieldCheck, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function BookPage() {
  const router = useRouter();
  const { trainId } = router.query;
  const [train, setTrain] = useState<Train | null>(null);
  const [passengerName, setPassengerName] = useState('');
  const [seatClass, setSeatClass] = useState('ECONOMY');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (router.isReady && trainId) {
      trainApi.getById(Number(trainId))
        .then((data) => {
          setTrain(data);
          const firstClass = (data.classes || 'ECONOMY').split(',')[0].trim();
          setSeatClass(firstClass);
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to load train details. Please select a train from Search.');
          setLoading(false);
        });
    }
  }, [router.isReady, trainId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerName.trim()) {
      setError('Please provide a valid passenger name.');
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const res = await reservationApi.create({
        trainId: Number(trainId),
        passengerName: passengerName.trim(),
        seatClass
      });
      router.push({
        pathname: '/confirmation',
        query: { code: res.reservationCode }
      });
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Reservation failed. Please check seat availability.';
      setError(msg);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-500 font-medium">Securing session & validating inventory...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link href="/trains" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-blue-600 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Search Results
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="gradient-header p-6 text-white">
          <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider block mb-1">Step 2 of 2 — Passenger Details</span>
          <h1 className="text-2xl font-bold">Complete Your Reservation</h1>
          {train && (
            <p className="text-sm text-blue-100 mt-1">
              Train {train.trainNumber} • {train.name} ({train.sourceStation} ➔ {train.destinationStation})
            </p>
          )}
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="text-sm">{error}</div>
            </div>
          )}

          {train && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block">Departure</span>
                <span className="font-bold text-slate-800 text-sm">{train.departureTime}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Arrival</span>
                <span className="font-bold text-slate-800 text-sm">{train.arrivalTime}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Remaining Seats</span>
                <span className="font-bold text-emerald-600 text-sm">{train.totalSeats} seats</span>
              </div>
              <div>
                <span className="text-slate-400 block">Ticket Fare</span>
                <span className="font-bold text-slate-900 text-sm">₹{train.fare || 1500}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Primary Passenger Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1.5">Enter name as shown on official government ID.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Travel Class</label>
              <select
                value={seatClass}
                onChange={(e) => setSeatClass(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 bg-white"
              >
                {(train?.classes || 'ECONOMY,AC,SL').split(',').map((cls) => (
                  <option key={cls.trim()} value={cls.trim()}>{cls.trim()}</option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center gap-3 text-xs text-blue-900">
              <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span>
                <strong>ACID Transaction Guarantee:</strong> Seats are locked atomically at the database level to prevent double-booking.
              </span>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="text-xs text-slate-500">
                <span>Total Payable: </span>
                <strong className="text-base text-slate-900 font-bold">₹{train?.fare || 1500}</strong>
              </div>

              <button
                type="submit"
                disabled={submitting || (train?.totalSeats || 0) <= 0}
                className="px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-2 shadow-lg shadow-blue-500/25 transition-all transform active:scale-95 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Confirming...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Confirm Booking</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

