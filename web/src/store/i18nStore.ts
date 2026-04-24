import { create } from 'zustand';
import { translations, type Translations, en } from '@/lib/i18n';

interface I18nState {
  language: string;
  t: Translations;
  setLanguage: (lang: string) => void;
}

export const useI18nStore = create<I18nState>((set) => ({
  language: 'en',
  t: en,
  setLanguage: (lang: string) => set({
    language: lang,
    t: translations[lang] || en,
  }),
}));

// Helper hook
export function useTranslation() {
  return useI18nStore((s) => s.t);
}

export function useLanguage() {
  return useI18nStore((s) => s.language);
}
