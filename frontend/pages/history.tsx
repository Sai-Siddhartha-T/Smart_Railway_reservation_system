import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { reservationApi, Reservation } from '../lib/api';
import { History, Train, Calendar, User, XCircle, CheckCircle, AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';

export default function HistoryPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const data = await reservationApi.getAll();
      setReservations(data);
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Unable to retrieve bookings from the server.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (code: string) => {
    if (!window.confirm(`Are you sure you want to cancel booking ${code}?`)) return;
    setCancellingCode(code);
    setMessage(null);
    try {
      const updated = await reservationApi.cancel(code);
      setMessage({ type: 'success', text: `Reservation ${code} has been successfully cancelled. Seat returned to inventory.` });
      // Update local state
      setReservations((prev) => prev.map((r) => r.reservationCode === code ? updated : r));
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Cancellation failed.' });
    } finally {
      setCancellingCode(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <History className="w-6 h-6 text-blue-600" />
            <span>My Booking History</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View all current reservations, download e-tickets, or manage cancellations.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-xl flex items-start gap-3 text-sm ${
          message.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600" />}
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-medium">Fetching reservation records...</p>
        </div>
      ) : reservations.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
          <Train className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Reservations Found</h3>
          <p className="text-sm text-slate-500">You haven&apos;t booked any train journeys yet.</p>
          <Link
            href="/trains"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20"
          >
            Search & Book Trains
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-4 px-6">PNR Code</th>
                  <th className="py-4 px-6">Train</th>
                  <th className="py-4 px-6">Route</th>
                  <th className="py-4 px-6">Passenger</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reservations.map((res) => {
                  const isConfirmed = res.status === 'CONFIRMED';
                  return (
                    <tr key={res.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-blue-600">
                        <Link href={`/confirmation?code=${res.reservationCode}`} className="hover:underline flex items-center gap-1">
                          {res.reservationCode}
                          <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                        </Link>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-slate-900 block">{res.train?.name || 'Express Train'}</span>
                        <span className="text-xs text-slate-500 font-mono">#{res.train?.trainNumber}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-slate-800 font-medium block">
                          {res.train?.sourceStation} ➔ {res.train?.destinationStation}
                        </span>
                        <span className="text-xs text-slate-400">
                          {res.train?.departureTime} - {res.train?.arrivalTime}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-slate-900 font-medium block">{res.passengerName}</span>
                        <span className="text-xs text-slate-500">Class: {res.seatClass}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isConfirmed
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {res.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {isConfirmed && (
                          <button
                            onClick={() => handleCancel(res.reservationCode)}
                            disabled={cancellingCode === res.reservationCode}
                            className="px-3.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50"
                          >
                            {cancellingCode === res.reservationCode ? 'Cancelling...' : 'Cancel'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

