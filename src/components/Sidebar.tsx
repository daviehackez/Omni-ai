import React from 'react';
import { useStore } from '../lib/store';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Mic, 
  GitMerge, 
  Blocks, 
  Settings,
  LogOut
} from 'lucide-react';
import { logout } from '../lib/firebase';

export default function Sidebar() {
  const { currentView, setCurrentView } = useStore();

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'chat', label: 'AI Chat', icon: MessageSquare },
    { id: 'voice', label: 'Voice Assistant', icon: Mic },
    { id: 'workflows', label: 'Workflows', icon: GitMerge },
    { id: 'connections', label: 'Connected Apps', icon: Blocks },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <aside className="w-64 h-full bg-slate-900 border border-slate-800 rounded-2xl flex flex-col py-6 gap-6 shrink-0">
      <div className="px-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-indigo-500/20">
          Ω
        </div>
        <div>
          <span className="text-sm font-bold tracking-tight text-white block">OmniAI Hub</span>
          <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider">v2.4.0-Stable</span>
        </div>
      </div>

      <nav className="flex-grow flex flex-col gap-1.5 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span className="font-medium text-xs tracking-wide uppercase">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-3 pt-4 border-t border-slate-800">
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all cursor-pointer"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span className="font-medium text-xs tracking-wide uppercase">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
