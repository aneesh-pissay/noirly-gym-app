/**
 * i18n setup. To add a language, drop `<lang>.json` into ./locales and add it to
 * RESOURCES below. Every UI string goes through t().
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import en from './locales/en.json';

export const RESOURCES = {
  en: { translation: en },
} as const;

export type SupportedLanguage = keyof typeof RESOURCES;
export const SUPPORTED_LANGUAGES = Object.keys(RESOURCES) as SupportedLanguage[];

export function deviceLanguage(): SupportedLanguage {
  const locales = RNLocalize.getLocales();
  for (const l of locales) {
    if ((SUPPORTED_LANGUAGES as string[]).includes(l.languageCode)) {
      return l.languageCode as SupportedLanguage;
    }
  }
  return 'en';
}

export function resolveLanguage(pref: string): SupportedLanguage {
  return pref !== 'system' && (SUPPORTED_LANGUAGES as string[]).includes(pref)
    ? (pref as SupportedLanguage)
    : deviceLanguage();
}

i18n.use(initReactI18next).init({
  resources: RESOURCES,
  lng: deviceLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
