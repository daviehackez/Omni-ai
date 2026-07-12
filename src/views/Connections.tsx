import React, { useState, useEffect } from 'react';
import { 
  Mail, Calendar, HardDrive, FileText, FileSpreadsheet, Presentation, 
  CheckSquare, Users, Github, Youtube, Facebook, MessageCircle, Link2, AlertCircle, Check
} from 'lucide-react';
import { googleSignIn, getAccessToken } from '../lib/firebase';
import { db } from '../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';

const apps = [
  { id: 'gmail', name: 'Gmail', icon: Mail, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/10' },
  { id: 'calendar', name: 'Google Calendar', icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/10' },
  { id: 'drive', name: 'Google Drive', icon: HardDrive, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/10' },
  { id: 'sheets', name: 'Google Sheets', icon: FileSpreadsheet, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/10' },
  { id: 'docs', name: 'Google Docs', icon: FileText, color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/10' },
  { id: 'slides', name: 'Google Slides', icon: Presentation, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/10' },
  { id: 'tasks', name: 'Google Tasks', icon: CheckSquare, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/10' },
  { id: 'contacts', name: 'Google Contacts', icon: Users, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/10' },
  { id: 'youtube', name: 'YouTube Content API', icon: Youtube, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/10' },
  { id: 'github', name: 'GitHub OAuth Gateway', icon: Github, color: 'text-slate-300', bg: 'bg-slate-700/20 border-slate-700/20' },
  { id: 'notion', name: 'Notion Integrations', icon: FileText, color: 'text-slate-200', bg: 'bg-slate-700/20 border-slate-700/20' },
  { id: 'facebook', name: 'Facebook Pages Business', icon: Facebook, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/10' },
  { id: 'whatsapp', name: 'WhatsApp Marketing Client', icon: MessageCircle, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/10' }
];

export default function Connections() {
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const [connectedApps, setConnectedApps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'connections'), (snapshot) => {
      const connectionsData: Record<string, boolean> = {};
      snapshot.docs.forEach(doc => {
        connectionsData[doc.id] = doc.data().connected;
      });
      setConnectedApps(connectionsData);
    });
    return unsubscribe;
  }, []);

  const handleConnectApp = async (appId: string) => {
    try {
      if (['gmail', 'calendar', 'drive', 'sheets', 'docs', 'slides', 'tasks', 'contacts', 'youtube'].includes(appId)) {
        await googleSignIn();
        showToast('success', 'Google Workspace authorized successfully!');
      } else {
        // Mock connection for others
        await new Promise(resolve => setTimeout(resolve, 1000));
        showToast('success', `Connected to ${appId.charAt(0).toUpperCase() + appId.slice(1)}!`);
      }
    } catch (e: any) {
      showToast('error', e.message || 'Failed to authorize.');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 text-slate-200">
      
      {/* Toast feedback notifications */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-2xl transition-all animate-bounce ${
          toast.type === 'success' 
            ? 'bg-emerald-950 border-emerald-500/30 text-emerald-300' 
            : 'bg-red-950 border-red-500/30 text-red-300'
        }`}>
          {toast.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span className="text-xs font-bold font-mono uppercase tracking-wide">{toast.message}</span>
        </div>
      )}

      <header className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Connected Apps & Services</h1>
          <p className="text-slate-400 text-xs mt-1">Connect your workspace accounts to delegate AI planning authorizations.</p>
        </div>
      </header>
      
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div className="flex gap-4 items-center">
             <div className="w-12 h-12 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
                <Link2 className="w-6 h-6 animate-pulse" />
             </div>
             <div>
               <h3 className="font-bold text-white text-md">Google Workspace Single Sign-On</h3>
               <p className="text-xs text-slate-400 mt-1 max-w-lg leading-relaxed">
                 Consolidates authentication for Gmail, Calendar, Drive, Sheets, Docs, Slides, Tasks, Contacts, and YouTube force-ssl under one secure token.
               </p>
             </div>
          </div>
          <button 
            onClick={() => handleConnectApp('gmail')} 
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-500/10"
          >
            Connect / Re-sync Token
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {apps.map(app => (
            <div key={app.id} className="border border-slate-800/80 hover:border-slate-700 rounded-2xl p-4 flex items-center justify-between transition-all bg-slate-950/20">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${app.bg} ${app.color}`}>
                  <app.icon className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-xs text-slate-200 block">{app.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">Status: {connectedApps[app.id] ? 'active' : 'idle'}</span>
                </div>
              </div>
              {connectedApps[app.id] ? (
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">
                  Connected
                </span>
              ) : (
                <button 
                  onClick={() => handleConnectApp(app.id)}
                  className="text-[10px] font-bold uppercase tracking-wider font-mono px-3 py-1.5 rounded-lg bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-600/20 transition-all cursor-pointer"
                >
                  Connect
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
