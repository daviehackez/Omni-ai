import { create } from 'zustand';

export type ViewState = 'dashboard' | 'chat' | 'voice' | 'workflows' | 'connections' | 'settings';

interface AppState {
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  openRouterKey: string | null;
  setOpenRouterKey: (key: string) => void;
}

export const useStore = create<AppState>((set) => ({
  currentView: 'dashboard',
  setCurrentView: (view) => set({ currentView: view }),
  openRouterKey: localStorage.getItem('openRouterKey'),
  setOpenRouterKey: (key) => {
    localStorage.setItem('openRouterKey', key);
    set({ openRouterKey: key });
  },
}));
