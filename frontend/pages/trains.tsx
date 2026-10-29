import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { trainApi, Train } from '../lib/api';
import { Search, Train as TrainIcon, Clock, DollarSign, Users, ArrowRight, AlertCircle, CheckCircle, Filter } from 'lucide-react';

export default function TrainsPage() {
  const router = useRouter();
  const [source, setSource] = useState((router.query.source as string) || '');
  const [destination, setDestination] = useState((router.query.destination as string) || '');
  const [trains, setTrains] = useState<Train[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrains = async (src: string, dst: string) => {
    setLoading(true);
    setError(null);
    try {
      let data: Train[];
      if (src.trim() || dst.trim()) {
        data = await trainApi.search(src, dst);
      } else {
        data = await trainApi.getAll();
      }
      setTrains(data);
    } catch (err: any) {
      setError('Unable to load trains. Please ensure the backend service is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (router.isReady) {
      const src = (router.query.source as string) || '';
      const dst = (router.query.destination as string) || '';
      setSource(src);
      setDestination(dst);
      fetchTrains(src, dst);
    }
  }, [router.isReady, router.query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTrains(source, destination);
  };

  const handleBook = (train: Train) => {
    router.push({
      pathname: '/book',
      query: { trainId: train.id }
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Filter Bar */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <TrainIcon className="w-6 h-6 text-blue-600" />
          <span>Find Available Trains</span>
        </h1>

        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Source Station</label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="e.g. Pune"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Destination Station</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Mumbai"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/20"
            >
              <Search className="w-4 h-4" />
              <span>Search Routes</span>
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {loading ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-medium text-sm">Querying live train schedules & inventory...</p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-sm">Database Connection Notice</h4>
            <p className="text-xs mt-1 text-amber-700">{error}</p>
          </div>
        </div>
      ) : trains.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8">
          <TrainIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700">No trains found</h3>
          <p className="text-sm text-slate-500 mt-1">Try searching for &quot;Pune&quot; to &quot;Mumbai&quot; or clear the filter to see all active trains.</p>
          <button
            onClick={() => { setSource(''); setDestination(''); fetchTrains('', ''); }}
            className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-semibold text-slate-700"
          >
            Show All Trains
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-slate-500 px-1">
            <span>Showing {trains.length} available service{trains.length > 1 ? 's' : ''}</span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {trains.map((train) => {
              const hasSeats = train.totalSeats > 0;
              return (
                <div
                  key={train.id}
                  className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold font-mono">
                        #{train.trainNumber}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">{train.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        hasSeats ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {hasSeats ? `${train.totalSeats} seats available` : 'Sold Out'}
                      </span>
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-slate-400 text-xs block">Departs</span>
                        <span className="font-bold text-slate-800 text-base">{train.departureTime}</span>
                        <span className="text-slate-600 text-xs block">{train.sourceStation}</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-slate-400 mb-1">{train.duration || '4h 00m'}</span>
                        <div className="w-24 h-0.5 bg-slate-200 relative flex items-center justify-center">
                          <TrainIcon className="w-3.5 h-3.5 text-blue-500 bg-white" />
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1">Direct</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-xs block">Arrives</span>
                        <span className="font-bold text-slate-800 text-base">{train.arrivalTime}</span>
                        <span className="text-slate-600 text-xs block">{train.destinationStation}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-xs text-slate-400">Classes:</span>
                      {(train.classes || 'ECONOMY,AC').split(',').map((cls) => (
                        <span key={cls} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                          {cls.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col md:items-end justify-between border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                    <div className="mb-3 text-right">
                      <span className="text-xs text-slate-400 block">Base Fare</span>
                      <span className="text-2xl font-extrabold text-slate-900">₹{train.fare || 1500}</span>
                    </div>

                    <button
                      onClick={() => handleBook(train)}
                      disabled={!hasSeats}
                      className={`px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                        hasSeats
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 active:scale-95'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span>{hasSeats ? 'Reserve Seat' : 'Unavailable'}</span>
                      {hasSeats && <ArrowRight className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

