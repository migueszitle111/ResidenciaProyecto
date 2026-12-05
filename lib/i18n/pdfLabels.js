/**
 * Rótulos que las rutas `app/api/pdf/generate-pdf/<tipo>/route.js` dibujan
 * con `page.drawText(...)` encima de la plantilla.
 *
 * Solo se traducen estos rótulos generados por código; los archivos de
 * plantilla (PLANTILLA_*.pdf) NO se traducen.
 *
 * "Céd." y "Dr." del pie de página se quedan igual en ambos idiomas
 * (decisión actual del plan), por eso no están aquí.
 *
 * Uso en una ruta:
 *   const { lang } = body;               // llega desde el ExportBar
 *   page.drawText(pdfLabel('diagnostico', lang), { ... });
 */
import { isLang, DEFAULT_LANG } from './translate.js';

export const PDF_LABELS = {
  diagnostico: { es: 'Diagnóstico', en: 'Diagnosis' },
  estudio: { es: 'Estudio', en: 'Study' },
  comentario: { es: 'Comentario', en: 'Comment' },
  radiculopatia: { es: 'Radiculopatía', en: 'Radiculopathy' },
};

/**
 * @param {keyof typeof PDF_LABELS} key
 * @param {unknown} lang  valor recibido en el body; si no es 'es'|'en' se usa español
 */
export function pdfLabel(key, lang) {
  const entry = PDF_LABELS[key];
  if (!entry) return '';
  const l = isLang(lang) ? lang : DEFAULT_LANG;
  return entry[l] ?? entry.es;
}
