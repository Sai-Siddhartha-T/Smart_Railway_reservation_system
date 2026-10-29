import React from 'react';
import Link from 'next/link';
import { Train, Shield, Cpu, Activity, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <Train className="w-5 h-5 text-blue-400" />
              <span>RailConnect AI</span>
            </div>
            <p className="text-sm text-slate-400">
              Next-generation railway reservation platform powered by Spring Boot 3, LangChain + Groq LLM, and real-time observability.
            </p>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-blue-400 transition-colors">Home</Link></li>
              <li><Link href="/trains" className="hover:text-blue-400 transition-colors">Search Trains</Link></li>
              <li><Link href="/lookup" className="hover:text-blue-400 transition-colors">PNR Status</Link></li>
              <li><Link href="/history" className="hover:text-blue-400 transition-colors">Booking History</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Architecture & DevOps</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-emerald-400" /> Spring Boot 3 & Postgres</li>
              <li className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-indigo-400" /> Python FastAPI + Groq LLM</li>
              <li className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-amber-400" /> Prometheus & Grafana</li>
              <li className="flex items-center gap-1.5">Jenkins CI/CD Automation</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Interactive Assistant</h4>
            <p className="text-xs text-slate-400 mb-3">
              Ask travel queries in natural language, explore routes, and track reservations.
            </p>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs">
              <span className="text-slate-300 font-medium">Sidecar Integration:</span>
              <div className="mt-1">
                <a href="sidecar://ai-assistant" className="text-blue-400 hover:underline flex items-center gap-1 font-mono">
                  sidecar://ai-assistant <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} RailConnect AI. Simulation environment for enterprise DevOps & SRE.</p>
          <div className="flex gap-4 mt-2 md:mt-0">
            <span>Spring Boot Actuator: :8080</span>
            <span>Prometheus: :9090</span>
            <span>Grafana: :3001</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

