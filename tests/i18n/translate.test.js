// Fase 0 del plan de traducción (PLAN_TRADUCCION_REPORTES_WEB.md):
// helpers puros de lib/i18n.
import { describe, it, expect } from 'vitest';
import { t, tr, trSection, trPorValor, joinConY, isLang } from '@/lib/i18n/translate';
import { getReportStrings, REPORT_STRINGS } from '@/lib/i18n/reportStrings';
import { ui } from '@/lib/i18n/ui';
import { pdfLabel, PDF_LABELS } from '@/lib/i18n/pdfLabels';

const NEURO = getReportStrings('neuronopatia');

describe('t()', () => {
  it('devuelve el idioma pedido', () => {
    expect(t(ui.diagnostico, 'es')).toBe('Diagnóstico');
    expect(t(ui.diagnostico, 'en')).toBe('Diagnosis');
  });
  it('cae a español si falta el idioma y no truena sin entrada', () => {
    expect(t({ es: 'Hola' }, 'en')).toBe('Hola');
    expect(t(undefined, 'en')).toBe('');
  });
});

describe('tr()', () => {
  it('en español devuelve el texto tal cual', () => {
    expect(tr(NEURO, ' hereditaria,', 'es')).toBe(' hereditaria,');
  });

  it('traduce por coincidencia exacta (incluye espacios y \\n\\n)', () => {
    expect(tr(NEURO, '\n\nPronóstico de recuperación completo.', 'en'))
      .toBe('\n\nComplete recovery prognosis.');
  });

  it('traduce ignorando espacios externos y conserva el espaciado original', () => {
    // En la web el fragmento lleva un espacio final que la llave de la app no tiene
    expect(tr(NEURO, '\n\nReinervación abundante; ', 'en')).toBe('\n\nAbundant reinnervation; ');
  });

  it('fail-safe: sin traducción devuelve el español', () => {
    expect(tr(NEURO, ' texto inexistente', 'en')).toBe(' texto inexistente');
    expect(tr(NEURO, '', 'en')).toBe('');
    expect(tr(undefined, 'x', 'en')).toBe('x');
  });

  it('todas las conclusiones (distintas) de Neuronopatía web tienen traducción', () => {
    const web = [
      'Neuronopatía motora (asta anterior medular)', 'Neuronopatía sensitiva (ganglio de la raíz dorsal)',
      ' hereditaria,', ' adquirida,',
      ' con denervación difusa severa (++++)', ' con denervación abundante progresiva (+++)',
      ' con denervación activa moderada (++)', ' sin denervación activa',
      ' simétrica. ', ' asimétrica. ',
      '\n\nReinervación abundante; ', '\n\nReinervación discreta; ', '\n\nSin reinervación; ',
      'pronóstico de recuperación completo.', 'pronóstico de recuperación pobre no funcional.',
      'pronóstico de recuperación nulo.', 'pronóstico de recuperación incierto.',
      ' distribución generalizada', ' distribución parcial',
      '\n\nPronóstico de recuperación completo.', '\n\nPronóstico de recuperación pobre no funcional.',
      '\n\nPronóstico de recuperación nulo.', '\n\nPronóstico de recuperación incierto.',
    ];
    const sinTraducir = web.filter((s) => tr(NEURO, s, 'en') === s);
    expect(sinTraducir).toEqual([]);
  });
});

describe('trSection()', () => {
  it('traduce títulos y nombres de botón', () => {
    expect(trSection(NEURO, 'titulos', 'Clasificación', 'en')).toBe('Classification');
    expect(trSection(NEURO, 'nombres', 'Hereditaria', 'en')).toBe('Hereditary');
    expect(trSection(NEURO, 'nombres', 'Hereditaria', 'es')).toBe('Hereditaria');
    expect(trSection(NEURO, 'nombres', 'NoExiste', 'en')).toBe('NoExiste');
  });
});

describe('trPorValor()', () => {
  const AUD = getReportStrings('auditiva');
  it('traduce por value cuando el español coincide', () => {
    expect(trPorValor(AUD, 'textos', 'rostral', ' A través de región rostral del tallo cerebral', 'en'))
      .toBe(' Through the rostral region of the brainstem');
  });
  it('acepta el value sin el lado (izquierdo/derecho/bilateral)', () => {
    expect(trPorValor(AUD, 'textos', 'izquierdonervio_auditivo', '; topográficamente a nivel de nervio auditivo.', 'en'))
      .toBe('; topographically at the level of the auditory nerve.');
  });
  it('si el value se reutiliza con otro texto, NO usa esa traducción (cae al texto)', () => {
    expect(trPorValor(AUD, 'textos', 'rostral', 'Topográficamente en región rostral (III-V),', 'en'))
      .toBe('Topographically in the rostral region (III-V),');
  });
  it('en español devuelve el texto tal cual y sin traducción deja el español', () => {
    expect(trPorValor(AUD, 'textos', 'rostral', 'X', 'es')).toBe('X');
    expect(trPorValor(AUD, 'textos', 'no_existe', 'texto raro', 'en')).toBe('texto raro');
  });
});

describe('joinConY()', () => {
  it('español: y / e', () => {
    expect(joinConY(['Bulbar'])).toBe('Bulbar');
    expect(joinConY(['Bulbar', 'Cervical'])).toBe('Bulbar y Cervical');
    expect(joinConY(['Bulbar', 'Cervical', 'Lumbar'])).toBe('Bulbar, Cervical y Lumbar');
    expect(joinConY(['Motora', 'Inactiva'])).toBe('Motora e Inactiva');
  });
  it('inglés: and', () => {
    expect(joinConY(['Bulbar', 'Cervical'], 'en')).toBe('Bulbar and Cervical');
    expect(joinConY(['Bulbar', 'Cervical', 'Lumbar'], 'en')).toBe('Bulbar, Cervical and Lumbar');
  });
  it('lista vacía', () => {
    expect(joinConY([])).toBe('');
    expect(joinConY(undefined)).toBe('');
  });
});

describe('getReportStrings()', () => {
  it('existen los 11 módulos portados de la app', () => {
    expect(Object.keys(REPORT_STRINGS).sort()).toEqual([
      'auditiva', 'miopatia', 'motoraCorticoespinal', 'neuronopatia', 'neuropatia',
      'plexopatia', 'polineuropatia', 'radiculopatia', 'somatosensorial',
      'unionNeuroMuscular', 'visual',
    ]);
  });
  it('módulo desconocido devuelve objeto vacío', () => {
    expect(getReportStrings('noExiste')).toEqual({});
  });
  it('todas las entradas tienen es y en', () => {
    const malas = [];
    for (const [mod, secs] of Object.entries(REPORT_STRINGS)) {
      for (const [sec, val] of Object.entries(secs)) {
        const entries = sec === 'studyTitle' ? { studyTitle: val } : val;
        for (const [k, e] of Object.entries(entries)) {
          if (typeof e?.es !== 'string' || typeof e?.en !== 'string') malas.push(`${mod}.${sec}.${k}`);
        }
      }
    }
    expect(malas).toEqual([]);
  });
});

describe('ui', () => {
  it('todas las entradas tienen es y en', () => {
    const malas = Object.entries(ui).filter(([, e]) => typeof e.es !== 'string' || typeof e.en !== 'string');
    expect(malas).toEqual([]);
  });
});

describe('pdfLabel()', () => {
  it('traduce los rótulos del PDF', () => {
    expect(pdfLabel('diagnostico', 'en')).toBe('Diagnosis');
    expect(pdfLabel('estudio', 'en')).toBe('Study');
    expect(pdfLabel('comentario', 'en')).toBe('Comment');
    expect(pdfLabel('radiculopatia', 'en')).toBe('Radiculopathy');
  });
  it('sin lang o con valor inválido usa español (no rompe las rutas actuales)', () => {
    expect(pdfLabel('diagnostico')).toBe('Diagnóstico');
    expect(pdfLabel('diagnostico', 'fr')).toBe('Diagnóstico');
    expect(pdfLabel('noExiste', 'en')).toBe('');
  });
  it('no incluye "Céd." (se queda igual en ambos idiomas)', () => {
    expect(Object.keys(PDF_LABELS)).not.toContain('cedula');
  });
});

describe('isLang()', () => {
  it('solo acepta es/en', () => {
    expect(isLang('es')).toBe(true);
    expect(isLang('en')).toBe(true);
    expect(isLang('fr')).toBe(false);
    expect(isLang(null)).toBe(false);
  });
});
