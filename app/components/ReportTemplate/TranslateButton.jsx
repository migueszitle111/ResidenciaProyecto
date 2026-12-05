'use client';

/**
 * Botón "T" para alternar el idioma del reporte (ES/EN).
 * Mismo diseño que MEDXproApp/src/components/FloatingTranslateButton.tsx:
 * círculo negro, borde naranja, letra "T" y un badge con el idioma
 * AL QUE se va a cambiar.
 *
 * Por defecto usa el LanguageContext; `language`/`onToggle` permiten
 * controlarlo desde fuera si hiciera falta.
 */
import { useLanguage } from '@/src/context/LanguageContext';
import { t } from '@/lib/i18n/translate';
import { ui } from '@/lib/i18n/ui';

const ORANGE = '#E85900';

export default function TranslateButton({ language, onToggle, size = 40, style }) {
  const ctx = useLanguage();
  const lang = language ?? ctx.lang;
  const toggle = onToggle ?? ctx.toggleLang;
  const nextLabel = lang === 'es' ? 'EN' : 'ES';
  const label = t(ui.traducirReporte, lang);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: '50%',
        background: '#000',
        border: `1.5px solid ${ORANGE}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        padding: 0,
        flexShrink: 0,
        transition: 'background 0.15s',
        ...style,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(232,89,0,0.18)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = '#000'; }}
    >
      <span style={{ color: '#fff', fontSize: Math.round(size * 0.4), fontWeight: 800, lineHeight: 1 }}>T</span>
      <span
        style={{
          position: 'absolute',
          bottom: -5,
          right: -6,
          minWidth: 20,
          textAlign: 'center',
          background: ORANGE,
          color: '#fff',
          fontSize: 8,
          fontWeight: 700,
          padding: '1px 4px',
          borderRadius: 8,
          lineHeight: '12px',
        }}
      >
        {nextLabel}
      </span>
    </button>
  );
}
