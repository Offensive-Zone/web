import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import global_en from "./translations/en/global.json";
import global_es from "./translations/es/global.json"; 


i18n
  // detect user language
  // learn more: https://github.com/i18next/i18next-browser-languageDetector
  .use(LanguageDetector)
  // pass the i18n instance to react-i18next.
  .use(initReactI18next)
  // init i18next
  // for all options read: https://www.i18next.com/overview/configuration-options
  .init({
    debug: false,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    resources: {
      en: {
        translation: global_en, 
      },
      es: {
        translation: global_es,    
      }
    },
    // English is the default. Spanish only when the visitor picks it with the
    // language switch (remembered in localStorage/cookie); the browser
    // language is not used.
    supportedLngs: ['en', 'es'],
    load: 'languageOnly',
    fallbackLng: 'en',
    detection: {
      order: ['localStorage', 'cookie'],
      caches: ['localStorage', 'cookie'],
    }
  });

// Keep <html lang> in sync with the active language (SEO, screen readers).
const syncHtmlLang = (lng) => {
  if (typeof document !== 'undefined') document.documentElement.lang = (lng || 'en').slice(0, 2);
};
syncHtmlLang(i18n.resolvedLanguage);
i18n.on('languageChanged', syncHtmlLang);

export default i18n;