import { create } from 'zustand';

interface AppState {
  isOnline: boolean;
  syncStatus: 'synced' | 'syncing' | 'pending' | 'failed';
  pendingSyncCount: number;
  currentLanguage: string;
  sidebarCollapsed: boolean;

  setOnline: (online: boolean) => void;
  setSyncStatus: (status: AppState['syncStatus']) => void;
  setPendingSyncCount: (count: number) => void;
  setLanguage: (lang: string) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  isOnline: navigator.onLine,
  syncStatus: 'synced',
  pendingSyncCount: 0,
  currentLanguage: localStorage.getItem('vidyapath_lang') || 'en',
  sidebarCollapsed: false,

  setOnline: (online) => set({ isOnline: online }),
  setSyncStatus: (status) => set({ syncStatus: status }),
  setPendingSyncCount: (count) => set({ pendingSyncCount: count }),
  setLanguage: (lang) => {
    localStorage.setItem('vidyapath_lang', lang);
    set({ currentLanguage: lang });
  },
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));
