import React from 'react';
import { Settings as SettingsIcon, ShieldCheck, Key, RefreshCw, Bell } from 'lucide-react';

export default function Settings() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 text-slate-200">
      <header className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-3">
          <SettingsIcon className="w-6 h-6 text-indigo-400" />
          System Settings & API Configuration
        </h1>
        <p className="text-slate-400 text-xs mt-1">Manage your integration keys, notification preferences, and security settings.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-white flex items-center gap-2"><Key className="w-4 h-4 text-emerald-400" /> API Keys</h3>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 uppercase font-bold">Gemini API Key</label>
            <input type="password" value="************************" disabled className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 uppercase font-bold">Firebase Config</label>
            <textarea value='{"projectId": "omniai-hub-...", ...}' disabled className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs h-20" />
          </div>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-indigo-400" /> Security & Sync</h3>
          <div className="flex justify-between items-center bg-slate-950/50 p-3 rounded-xl border border-slate-800">
            <span className="text-xs">Real-time Data Sync</span>
            <div className="w-10 h-5 bg-emerald-600 rounded-full flex items-center justify-end px-1"><div className="w-3 h-3 bg-white rounded-full"></div></div>
          </div>
          <div className="flex justify-between items-center bg-slate-950/50 p-3 rounded-xl border border-slate-800">
            <span className="text-xs">Notify on Auth Failure</span>
            <div className="w-10 h-5 bg-emerald-600 rounded-full flex items-center justify-end px-1"><div className="w-3 h-3 bg-white rounded-full"></div></div>
          </div>
          <button className="w-full bg-slate-800 hover:bg-slate-700 py-3 rounded-xl text-xs font-bold text-white">Reset & Clear Local Cache</button>
        </section>
      </div>
    </div>
  );
}
