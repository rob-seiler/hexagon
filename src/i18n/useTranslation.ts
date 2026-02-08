import { create } from 'zustand';
import { translations, type Locale, type TranslationKey } from './translations';

const STORAGE_KEY = 'hexagon-planner-locale';

function getInitialLocale(): Locale {
  // Check localStorage first
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'de' || stored === 'en') {
    return stored;
  }

  // Detect browser language
  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith('de')) {
    return 'de';
  }

  return 'en';
}

interface LocaleStore {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const useLocale = create<LocaleStore>((set) => ({
  locale: getInitialLocale(),
  setLocale: (locale) => {
    localStorage.setItem(STORAGE_KEY, locale);
    set({ locale });
  },
}));

export function useTranslation() {
  const { locale, setLocale } = useLocale();

  const t = (key: TranslationKey): string => {
    return translations[locale][key];
  };

  return { t, locale, setLocale };
}
