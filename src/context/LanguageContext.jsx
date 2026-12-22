'use client';

/**
 * Idioma activo de los reportes (ES/EN). Equivalente web de
 * MEDXproApp/src/contexts/LanguageContext.tsx.
 *
 * - Se guarda en localStorage ('reportLanguage') porque los enlaces del menú
 *   de reportes recargan la página completa.
 * - El primer render SIEMPRE es 'es' (igual que en el servidor) y el valor
 *   guardado se aplica en un useEffect, para no provocar errores de hidratación.
 * - localStorage puede fallar (modo privado, bloqueado): todo va en try/catch
 *   y la página sigue funcionando en español.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LANG, isLang } from '@/lib/i18n/translate';

const STORAGE_KEY = 'reportLanguage';

const LanguageContext = createContext(undefined);

function guardar(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (e) {
    console.warn('No se pudo guardar el idioma', e);
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(DEFAULT_LANG);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isLang(saved)) setLangState(saved);
    } catch (e) {
      console.warn('No se pudo leer el idioma guardado', e);
    }
  }, []);

  const setLang = useCallback((next) => {
    if (!isLang(next)) return;
    setLangState(next);
    guardar(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'es' ? 'en' : 'es';
      guardar(next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ lang, setLang, toggleLang }), [lang, setLang, toggleLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage debe usarse dentro de un LanguageProvider');
  }
  return ctx;
}
