import React, { useState, useEffect } from 'react';
import { 
  Play, CheckCircle, XCircle, Clock, Zap, Cpu, Server, Shield, 
  ArrowUpRight, RefreshCw, Layers, Bell, Activity, PlayCircle
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function Dashboard() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'logs'), orderBy('time', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLogs(logsData);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 text-slate-200">
      {/* Top Header Row - Bento 1 */}
      <header className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight text-white">OmniAI Automation Dashboard</h1>
            <span className="bg-indigo-500/10 text-indigo-400 text-[10px] font-mono px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-widest">
              v2.4.0-Stable
            </span>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Real-time analytics, automated step sequencing pipelines, and AI core health.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-850 px-4 py-2 rounded-xl flex items-center gap-2 border border-slate-800 text-[11px] font-medium text-slate-300">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            OpenRouter: Claude 3.5 & Gemini 1.5
          </div>
          <button 
            onClick={() => {
              setIsSyncing(true);
              setTimeout(() => setIsSyncing(false), 1500);
            }}
            className="p-2.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 text-slate-300 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Bento Grid layout */}
      <div className="grid grid-cols-12 gap-6">
        
        {/* Left Side: Stats and Efficiency (Col span 8) */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Active Workflows', value: '4', icon: Layers, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
              { label: 'Steps Completed', value: '182', icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              { label: 'Auto-Retries', value: '14', icon: RefreshCw, color: 'text-amber-400', bg: 'bg-amber-500/10' },
              { label: 'Hours Reclaimed', value: '42.5h', icon: Clock, color: 'text-purple-400', bg: 'bg-purple-500/10' },
            ].map((stat, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-3.5">
                <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} border border-current/10 shrink-0`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">{stat.label}</p>
                  <h2 className="text-lg font-bold text-white mt-0.5">{stat.value}</h2>
                </div>
              </div>
            ))}
          </div>

          {/* Efficiency Score Graph Bento */}
          <section className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-6 flex flex-col justify-between h-56">
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Pipeline Efficiency Rating</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Success accuracy across multi-step dependency paths.</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-mono">
                  Optimized
                </span>
              </div>
            </div>
            
            <div className="flex items-end gap-1.5 h-20 pt-4">
              <div className="flex-1 bg-indigo-500/20 rounded-lg h-[40%] hover:bg-indigo-500/35 transition-all"></div>
              <div className="flex-1 bg-indigo-500/20 rounded-lg h-[60%] hover:bg-indigo-500/35 transition-all"></div>
              <div className="flex-1 bg-indigo-500/20 rounded-lg h-[85%] hover:bg-indigo-500/35 transition-all"></div>
              <div className="flex-1 bg-indigo-500/20 rounded-lg h-[70%] hover:bg-indigo-500/35 transition-all"></div>
              <div className="flex-1 bg-indigo-500/40 rounded-lg h-[95%] hover:bg-indigo-500/55 transition-all"></div>
              <div className="flex-1 bg-indigo-500/20 rounded-lg h-[45%] hover:bg-indigo-500/35 transition-all"></div>
              <div className="flex-1 bg-indigo-500/30 rounded-lg h-[80%] hover:bg-indigo-500/45 transition-all"></div>
              <div className="flex-1 bg-indigo-500 rounded-lg h-[98%] shadow-lg shadow-indigo-500/30"></div>
            </div>

            <div className="flex justify-between items-center mt-4 border-t border-indigo-500/10 pt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-white font-mono">98.4%</span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wide">+12.3% vs Last Week</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono uppercase">7-Day Real-Time Log Sync</span>
            </div>
          </section>

          {/* Connected Apps Grid */}
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Active Connection Gateways</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { name: 'Gmail', icon: 'GM', status: 'online' },
                { name: 'GitHub', icon: 'GH', status: 'online' },
                { name: 'Notion', icon: 'NO', status: 'online' },
                { name: 'Firebase', icon: 'FB', status: 'online' },
                { name: 'WhatsApp', icon: 'WA', status: 'warning' },
              ].map((conn, idx) => (
                <div key={idx} className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between items-start gap-3 relative">
                  <span className="absolute top-2 right-2 flex h-1.5 w-1.5">
                    <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                      conn.status === 'online' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}></span>
                  </span>
                  <div className="text-xs font-extrabold font-mono text-indigo-400 bg-indigo-500/5 border border-indigo-500/10 p-1.5 rounded">
                    {conn.icon}
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-white block">{conn.name}</span>
                    <span className="text-[9px] text-slate-500 font-mono">Verified API</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* Right Side: Log Feed (Col span 4) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          
          {/* Recent execution log feeds */}
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col flex-grow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Execution Logs</h3>
              <span className="text-[9px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/10 px-2 py-0.5 rounded uppercase">Live</span>
            </div>
            
            <div className="space-y-4 flex-grow overflow-auto max-h-[340px]">
              {logs.map((log, i) => (
                <div key={log.id || i} className={`flex items-start gap-3 border-l-2 pl-3 py-1 ${
                  log.status === 'success' ? 'border-emerald-500' : 'border-amber-500'
                }`}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white">{log.name}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-sans">{log.reasoning}</p>
                    <div className="flex gap-2 items-center text-[9px] font-mono text-slate-500">
                      <span>{log.time}</span>
                      <span>•</span>
                      <span className={log.status === 'success' ? 'text-emerald-400' : 'text-amber-400'}>
                        {log.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Scheduler / Upcoming schedule queue */}
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Scheduled Pipelines</h3>
            <div className="space-y-3">
              {[
                { name: 'Weekly System DB Backup', cron: 'Sun 00:00' },
                { name: 'Daily Standup Summary Run', cron: 'Daily 09:00' },
                { name: 'WhatsApp Promo Campaign', cron: 'Mon 09:00' },
              ].map((sch, i) => (
                <div key={i} className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/80 flex justify-between items-center">
                  <span className="text-xs font-medium text-slate-300">{sch.name}</span>
                  <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    {sch.cron}
                  </span>
                </div>
              ))}
            </div>
          </section>

        </div>

      </div>
    </div>
  );
}
