import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Server, Database, Bot, BarChart3, CheckCircle, AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';

export default function AdminPage() {
  const [backendHealth, setBackendHealth] = useState<any>(null);
  const [aiHealth, setAiHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const bRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8085'}/actuator/health`, { timeout: 3000 });
      setBackendHealth(bRes.data);
    } catch (e: any) {
      setBackendHealth({ status: 'OFFLINE', error: e.message });
    }

    try {
      const aRes = await axios.get(`${process.env.NEXT_PUBLIC_AI_URL || 'http://localhost:8000'}/health`, { timeout: 3000 });
      setAiHealth(aRes.data);
    } catch (e: any) {
      setAiHealth({ status: 'OFFLINE', error: e.message });
    }
    setLoading(false);
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-600" />
            <span>System Telemetry & Observability</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time health status, telemetry endpoints, and monitoring dashboards.
          </p>
        </div>

        <button
          onClick={checkHealth}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          <span>Refresh Health</span>
        </button>
      </div>

      {/* Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Backend */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Backend API</h3>
                <span className="text-xs text-slate-400">Spring Boot 3 (Java 21)</span>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              backendHealth?.status === 'UP' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {backendHealth?.status || 'CHECKING'}
            </span>
          </div>
          <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <span>Endpoint:</span>
              <span className="font-mono text-slate-700">{process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8085'}/actuator/health</span>
            </div>
            <div className="flex justify-between">
              <span>Metrics:</span>
              <a href={`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8085'}/actuator/prometheus`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1 font-mono">
                /actuator/prometheus <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* AI Service */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">AI Microservice</h3>
                <span className="text-xs text-slate-400">FastAPI + LangChain + Groq</span>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              aiHealth?.status === 'ok' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {aiHealth?.status === 'ok' ? 'UP' : 'CHECKING'}
            </span>
          </div>
          <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <span>Endpoint:</span>
              <span className="font-mono text-slate-700">:8000/health</span>
            </div>
            <div className="flex justify-between">
              <span>Metrics:</span>
              <a href="http://localhost:8000/metrics" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1 font-mono">
                :8000/metrics <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* PostgreSQL */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Database</h3>
                <span className="text-xs text-slate-400">PostgreSQL 16 Relational</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              ACTIVE
            </span>
          </div>
          <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <span>Port:</span>
              <span className="font-mono text-slate-700">5432</span>
            </div>
            <div className="flex justify-between">
              <span>Database Name:</span>
              <span className="font-mono text-slate-700">railway</span>
            </div>
          </div>
        </div>
      </div>

      {/* External Monitoring Portals */}
      <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl">
        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-amber-400" />
          <span>Real-Time Observability Portals</span>
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          Access full metrics scrapers, PromQL consoles, and Grafana performance dashboards configured in Docker Compose.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href="http://localhost:9090"
            target="_blank"
            rel="noreferrer"
            className="p-5 bg-slate-800/80 hover:bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-between group transition-all"
          >
            <div>
              <h4 className="font-bold text-slate-200 group-hover:text-blue-400 transition-colors">Prometheus Metrics Server</h4>
              <p className="text-xs text-slate-400 mt-1">Port 9090 • Targets, Alerts, & PromQL Engine</p>
            </div>
            <ExternalLink className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
          </a>

          <a
            href="http://localhost:3001"
            target="_blank"
            rel="noreferrer"
            className="p-5 bg-slate-800/80 hover:bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-between group transition-all"
          >
            <div>
              <h4 className="font-bold text-slate-200 group-hover:text-amber-400 transition-colors">Grafana Dashboards</h4>
              <p className="text-xs text-slate-400 mt-1">Port 3001 • Provisioned JVM & Load Test Dashboards</p>
            </div>
            <ExternalLink className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
          </a>
        </div>
      </div>
    </div>
  );
}

