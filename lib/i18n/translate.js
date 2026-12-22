/**
 * Helpers de traducción ES/EN para los reportes (sin dependencias de React,
 * se pueden usar en cliente, servidor y tests).
 *
 * Mismas reglas que la app (MEDXproApp/src/translations/translations.ts):
 *  - Fail-safe: si no hay traducción, se devuelve el español.
 *  - Solo se traduce para mostrar; nunca la identidad (values, llaves de overlays).
 */

export const LANGS = /** @type {const} */ (['es', 'en']);
export const DEFAULT_LANG = 'es';

export const isLang = (v) => v === 'es' || v === 'en';

/**
 * Resuelve una entrada bilingüe al idioma activo.
 * @param {{ es: string, en: string } | undefined} entry
 * @param {'es'|'en'} lang
 */
export const t = (entry, lang) => {
  if (!entry) return '';
  return entry[lang] ?? entry.es;
};

// Orden de búsqueda: primero los fragmentos clínicos, luego los rótulos.
const LOOKUP_SECTIONS = ['textos', 'textosLista', 'nombres', 'titulos', 'labels', 'listaValores', 'listaCategorias', 'zonas'];

// Índice por llave recortada (trim) de cada diccionario, calculado una sola vez.
const trimmedIndexCache = new WeakMap();

function getTrimmedIndex(dict) {
  let idx = trimmedIndexCache.get(dict);
  if (idx) return idx;
  idx = new Map();
  for (const sec of LOOKUP_SECTIONS) {
    const entries = dict[sec];
    if (!entries) continue;
    for (const [key, entry] of Object.entries(entries)) {
      const k = key.trim();
      if (k && !idx.has(k)) idx.set(k, entry);
    }
  }
  trimmedIndexCache.set(dict, idx);
  return idx;
}

/**
 * Traduce un fragmento en español usando el diccionario de un módulo.
 *
 * 1. Coincidencia exacta de la llave (con sus espacios / "\n\n").
 * 2. Si no, coincidencia ignorando espacios al inicio/fin, conservando el
 *    espaciado ORIGINAL del fragmento (para no romper cómo se concatenan).
 * 3. Si no hay traducción, devuelve el español tal cual.
 *
 * @param {object} dict      resultado de getReportStrings(modulo)
 * @param {string} textoEs   fragmento en español
 * @param {'es'|'en'} lang
 */
export function tr(dict, textoEs, lang) {
  if (!textoEs || lang !== 'en' || !dict) return textoEs ?? '';

  for (const sec of LOOKUP_SECTIONS) {
    const entry = dict[sec]?.[textoEs];
    if (entry) return entry.en ?? textoEs;
  }

  const core = textoEs.trim();
  if (!core) return textoEs;
  const entry = getTrimmedIndex(dict).get(core);
  if (!entry || entry.en == null) return textoEs;

  const leading = textoEs.match(/^\s*/)[0];
  const trailing = textoEs.match(/\s*$/)[0];
  return leading + entry.en.trim() + trailing;
}

/**
 * Traduce un texto de una sección concreta (p. ej. 'titulos' o 'nombres').
 * Útil para botones y títulos de paso, donde no conviene buscar en todo.
 */
export function trSection(dict, section, textoEs, lang) {
  if (!textoEs || lang !== 'en') return textoEs ?? '';
  const entry = dict?.[section]?.[textoEs] ?? dict?.[section]?.[textoEs.trim()];
  return entry?.en ?? textoEs;
}

const normaliza = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

/**
 * Traducción "por valor" (como la app en los reportes de Potenciales), con
 * verificación: la entrada del diccionario solo se usa si su español coincide
 * con el texto que realmente muestra la web. Así, si la web reutiliza un value
 * con otro texto (p. ej. Auditiva, región en el flujo "indemne"), no se cuela
 * una traducción equivocada.
 *
 * Orden: dict[section][value] → dict[section][value sin lado] → tr() por texto → español.
 *
 * @param {object} dict      getReportStrings(modulo)
 * @param {string} section   'textos' | 'labels'
 * @param {string} value     value interno (p. ej. 'izquierdonervio_auditivo')
 * @param {string} textoEs   texto en español que muestra la web
 * @param {'es'|'en'} lang
 */
export function trPorValor(dict, section, value, textoEs, lang) {
  if (lang !== 'en' || !textoEs) return textoEs ?? '';
  // "izquierdonervio_auditivo" y "izquierdo_lumbasacro" → sin el lado (con o sin guion bajo)
  const sinLado = String(value ?? '').replace(/^(izquierdo|derecho|bilateral)_?/, '');
  for (const v of [value, sinLado]) {
    const e = dict?.[section]?.[v];
    if (e && normaliza(e.es) === normaliza(textoEs)) return e.en;
  }
  return tr(dict, textoEs, lang);
}

/**
 * Une una lista con la conjunción del idioma:
 *  - es: "a, b y c"  (usa "e" si la última palabra empieza con "i")
 *  - en: "a, b and c"
 * @param {string[]} arr
 * @param {'es'|'en'} [lang='es']
 */
export function joinConY(arr, lang = 'es') {
  if (!arr || arr.length === 0) return '';
  if (arr.length === 1) return arr[0];
  const last = arr[arr.length - 1];
  if (lang === 'en') {
    return arr.length === 2
      ? `${arr[0]} and ${last}`
      : `${arr.slice(0, -1).join(', ')} and ${last}`;
  }
  const conj = last.trim().toLowerCase().startsWith('i') ? ' e ' : ' y ';
  return arr.length === 2
    ? arr[0] + conj + last
    : arr.slice(0, -1).join(', ') + conj + last;
}
