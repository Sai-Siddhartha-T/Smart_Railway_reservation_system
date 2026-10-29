import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Search, Train, Calendar, Users, Sparkles, ShieldCheck, Clock, ArrowRight, Bot, Compass, CheckCircle2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [source, setSource] = useState('Pune');
  const [destination, setDestination] = useState('Mumbai');
  const [date, setDate] = useState('2026-11-01');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push({
      pathname: '/trains',
      query: { source, destination, date }
    });
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden hero-pattern text-white py-20 lg:py-28">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/60 to-slate-950" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Next-Gen AI Travel Assistant Integrated</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Smarter, Faster <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-amber-300 bg-clip-text text-transparent">
                Railway Reservations
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl font-normal leading-relaxed">
              Book train journeys with real-time seat availability, intelligent natural-language route assistance, and end-to-end transactional reliability.
            </p>
          </div>

          {/* Quick Search Card */}
          <div className="mt-12 bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-200/80 text-slate-900">
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">From Station</label>
                <div className="relative">
                  <Train className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="e.g. Pune"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 bg-slate-50/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">To Station</label>
                <div className="relative">
                  <Compass className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Mumbai"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 bg-slate-50/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Journey Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 bg-slate-50/50"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all transform active:scale-[0.98]"
                >
                  <Search className="w-5 h-5" />
                  <span>Search Trains</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular Corridors</h2>
            <p className="text-sm text-slate-500">Frequently booked intercity routes with high availability</p>
          </div>
          <Link href="/trains" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
            View all trains <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { from: 'Pune', to: 'Mumbai', time: '4h 00m', trains: '12345 Express Line', fare: '₹1,500' },
            { from: 'Mumbai', to: 'Goa', time: '6h 00m', trains: '54321 Coastal Rider', fare: '₹2,000' },
            { from: 'Delhi', to: 'Jaipur', time: '4h 30m', trains: '99881 Pink City Superfast', fare: '₹1,250' },
          ].map((route, i) => (
            <div
              key={i}
              onClick={() => router.push({ pathname: '/trains', query: { source: route.from, destination: route.to } })}
              className="bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-blue-300 hover:shadow-xl transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-blue-600 mb-2">
                <span>Fast Corridor</span>
                <span className="text-slate-400 font-normal">{route.time}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                {route.from} ➔ {route.to}
              </h3>
              <p className="text-xs text-slate-500 mt-1">{route.trains}</p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">Starting at {route.fare}</span>
                <span className="text-xs font-medium text-blue-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Book now <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Enterprise Architecture & Observability</h2>
            <p className="text-slate-400 mt-2 text-sm">
              Engineered with transactional integrity in PostgreSQL, real-time Prometheus telemetry, and LangChain orchestration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/80">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">AI Travel Assistant</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Natural-language travel planner backed by Groq LLM and Spring Boot tools. Instant answers on schedules, fares, and PNR status.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/80">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">ACID Overbooking Protection</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Strict database-level transactional locking guarantees that concurrent reservations never exceed physical seat capacities.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/80">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">Live Prometheus & Grafana</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Micrometer telemetry exports JVM memory, HTTP request latencies, and container metrics for real-time SRE monitoring.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

