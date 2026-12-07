import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LanguageCode } from '../types/fishing';
import { EXTRA_TRANSLATIONS, ExtraStrings } from './communityAndFieldTranslations';
import { MARKETPLACE_TRANSLATIONS, MarketplaceStrings } from './marketplaceAndAdminTranslations';
import { AppStrings, getLocaleForLang, LANGUAGES, TRANSLATIONS } from './translations';

const LOCAL_LANG_KEY = 'bistro_language_v1';

interface I18nContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  t: AppStrings;
  c: ExtraStrings;
  m: MarketplaceStrings;
  locale: string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'sr',
  setLang: () => {},
  t: TRANSLATIONS.sr,
  c: EXTRA_TRANSLATIONS.sr,
  m: MARKETPLACE_TRANSLATIONS.sr,
  locale: getLocaleForLang('sr'),
});

export function isValidLangCode(value: string | null | undefined): value is LanguageCode {
  return (
    value === 'sr' ||
    value === 'en' ||
    value === 'de' ||
    value === 'sk' ||
    value === 'hu' ||
    value === 'fr' ||
    value === 'es' ||
    value === 'it' ||
    value === 'pl' ||
    value === 'nl' ||
    value === 'ro' ||
    value === 'other'
  );
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_LANG_KEY);
      if (isValidLangCode(saved)) return saved;
    } catch {
      // Ignore storage error
    }
    return 'sr';
  });

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    try {
      localStorage.setItem(LOCAL_LANG_KEY, next);
    } catch {
      // Ignore storage error
    }
  }, []);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.sr;
  const c = EXTRA_TRANSLATIONS[lang] || EXTRA_TRANSLATIONS.sr;
  const m = MARKETPLACE_TRANSLATIONS[lang] || MARKETPLACE_TRANSLATIONS.sr;
  const locale = getLocaleForLang(lang);

  useEffect(() => {
    document.documentElement.lang = LANGUAGES.find((l) => l.code === lang)?.locale || 'sr-Latn-RS';
    document.title = t.appName;
  }, [lang, t.appName]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t, c, m, locale }}>
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
