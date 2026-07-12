import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import { useStore } from './lib/store';
import { initAuth, googleSignIn, demoSignIn } from './lib/firebase';
import { User } from 'firebase/auth';

// Views
import Dashboard from './views/Dashboard';
import Chat from './views/Chat';
import Connections from './views/Connections';
import VoiceAssistant from './views/Voice';
import Workflows from './views/Workflows';
import Settings from './views/Settings';

export default function App() {
  const { currentView } = useStore();
  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setUser(user);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      setAuthError(err.message || 'Authentication was cancelled or blocked by popup settings.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleDemoLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await demoSignIn();
      setUser(result.user);
      setNeedsAuth(false);
    } catch (err) {
      console.error('Demo login failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (needsAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 rounded-2xl border border-slate-800 p-8 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/20">
            <span className="text-white text-3xl font-bold">Ω</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">OmniAI Automation Hub</h1>
            <p className="text-slate-400 mt-2 text-sm">
              Connect multiple apps, build visual workflows, and schedule AI automated tasks.
            </p>
          </div>

          {authError && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-left">
              <p className="text-xs text-amber-400 font-medium">Notice:</p>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                Google Auth popup was blocked or closed. In local preview iframe environments, please click the <strong>Enter Sandbox Mode</strong> button below to test the full app features instantly.
              </p>
            </div>
          )}
          
          <div className="space-y-3">
            <button 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-950 px-4 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer text-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>

            <button 
              onClick={handleDemoLogin}
              disabled={isLoggingIn}
              className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-4 py-3.5 rounded-xl font-bold transition-all cursor-pointer text-sm"
            >
              Enter Sandbox Mode (Demo)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden p-4 gap-4">
      <Sidebar />
      <main className="flex-1 overflow-auto bg-slate-900/30 border border-slate-800/80 rounded-2xl flex flex-col relative">
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'chat' && <Chat />}
        {currentView === 'connections' && <Connections />}
        {currentView === 'workflows' && <Workflows />}
        {currentView === 'voice' && <VoiceAssistant />}
        {currentView === 'settings' && <Settings />}
      </main>
    </div>
  );
}
