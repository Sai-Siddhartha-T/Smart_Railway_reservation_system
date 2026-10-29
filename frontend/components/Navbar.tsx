import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Train, Bot, Search, Calendar, History, ShieldCheck, Activity } from 'lucide-react';

export default function Navbar() {
  const router = useRouter();

  const navItems = [
    { href: '/', label: 'Home', icon: Train },
    { href: '/trains', label: 'Search Trains', icon: Search },
    { href: '/history', label: 'My Bookings', icon: History },
    { href: '/lookup', label: 'PNR Lookup', icon: Calendar },
    { href: '/assistant', label: 'AI Assistant', icon: Bot, highlight: true },
    { href: '/admin', label: 'Observability', icon: Activity },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Train className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-200 bg-clip-text text-transparent">
                RailConnect AI
              </span>
              <span className="block text-xs text-blue-400 font-medium">Smart Travel & Reservations</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = router.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    item.highlight
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:from-blue-500 hover:to-indigo-500 hover:shadow-indigo-500/25'
                      : isActive
                      ? 'bg-slate-800 text-blue-400'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${item.highlight ? 'animate-pulse' : ''}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/assistant"
              className="md:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
            >
              <Bot className="w-4 h-4" /> AI Assistant
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

