import { create } from 'zustand';
import { useI18nStore } from './i18nStore';

export type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

export interface User {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  grade?: string;
  preferredLanguage: string;  // Interface language
  aiLanguage: string;         // AI Tutor language
  isActive: boolean;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setUser: (user: User) => void;
  setAccessToken: (token: string) => void;
  login: (user: User, token: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: localStorage.getItem('vidyapath_access_token'),
  isAuthenticated: !!localStorage.getItem('vidyapath_access_token'),
  isLoading: true,

  setUser: (user) => {
    // Sync interface language with i18n store
    useI18nStore.getState().setLanguage(user.preferredLanguage || 'en');
    set({ user, isAuthenticated: true });
  },

  setAccessToken: (token) => {
    localStorage.setItem('vidyapath_access_token', token);
    set({ accessToken: token, isAuthenticated: true });
  },

  login: (user, token) => {
    localStorage.setItem('vidyapath_access_token', token);
    // Sync interface language with i18n store
    useI18nStore.getState().setLanguage(user.preferredLanguage || 'en');
    set({ user, accessToken: token, isAuthenticated: true, isLoading: false });
  },

  logout: () => {
    localStorage.removeItem('vidyapath_access_token');
    useI18nStore.getState().setLanguage('en');
    set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
  },

  setLoading: (loading) => set({ isLoading: loading }),
}));
