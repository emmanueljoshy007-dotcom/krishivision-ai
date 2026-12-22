import { createContext, useContext, useState } from 'react';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('kv_lang') || 'en');

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'ml' : 'en';
      localStorage.setItem('kv_lang', next);
      return next;
    });
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, isMl: lang === 'ml' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
