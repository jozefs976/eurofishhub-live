import React, { createContext, useContext, useMemo } from 'react';
import {
  DEFAULT_ENABLED_COUNTRIES,
  getActiveLanguagesForCountries,
  normalizeEnabledCountries,
} from '../config/countries';
import { EUROPEAN_COUNTRIES, EuropeanCountry } from '../data/europeanCountries';
import { LanguageCode } from '../types/fishing';

interface EnabledCountriesContextValue {
  enabledCountryCodes: string[];
  enabledCountrySet: Set<string>;
  enabledCountries: EuropeanCountry[];
  isMultiCountry: boolean;
  defaultCountryCode: string;
  activeLanguages: LanguageCode[];
}

const defaultCodes = [...DEFAULT_ENABLED_COUNTRIES];

const EnabledCountriesContext = createContext<EnabledCountriesContextValue>({
  enabledCountryCodes: defaultCodes,
  enabledCountrySet: new Set(defaultCodes),
  enabledCountries: EUROPEAN_COUNTRIES.filter((c) => defaultCodes.includes(c.code)),
  isMultiCountry: defaultCodes.length > 1,
  defaultCountryCode: defaultCodes[0] || 'RS',
  activeLanguages: getActiveLanguagesForCountries(defaultCodes),
});

export const EnabledCountriesProvider: React.FC<{
  enabledCountryCodes: string[];
  children: React.ReactNode;
}> = ({ enabledCountryCodes, children }) => {
  const value = useMemo<EnabledCountriesContextValue>(() => {
    const normalized = normalizeEnabledCountries(enabledCountryCodes);
    const set = new Set(normalized);
    const filtered = EUROPEAN_COUNTRIES.filter((c) => set.has(c.code.toUpperCase()));
    const safeFiltered =
      filtered.length > 0
        ? filtered
        : EUROPEAN_COUNTRIES.filter((c) => c.code === 'RS');
    return {
      enabledCountryCodes: normalized,
      enabledCountrySet: set,
      enabledCountries: safeFiltered,
      isMultiCountry: normalized.length > 1,
      defaultCountryCode: normalized[0] || 'RS',
      activeLanguages: getActiveLanguagesForCountries(normalized),
    };
  }, [enabledCountryCodes]);

  return (
    <EnabledCountriesContext.Provider value={value}>
      {children}
    </EnabledCountriesContext.Provider>
  );
};

export function useEnabledCountries(): EnabledCountriesContextValue {
  return useContext(EnabledCountriesContext);
}
