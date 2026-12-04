'use client';
/*
 * reportePendiente.js — Guarda por un rato el PDF de un reporte para enviarlo junto con otro.
 *
 * Flujo: el médico genera el ENMG y va a un esquema anatómico (o al revés). El PDF del
 * primero se guarda aquí; al generar el segundo, la ventana de Link se abre con los dos.
 *
 * Se guarda en IndexedDB del navegador (un PDF no cabe en localStorage), nunca en el
 * servidor. Vence a las 2 horas y se borra al crear el link o al quitarlo de la lista.
 *
 * Tipos: 'enmg' (lo guarda el ENMG para los esquemas) y 'esquema' (al revés).
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const DB = 'medxpro-reportes';
const STORE = 'pendientes';
const VIGENCIA_MS = 2 * 60 * 60 * 1000;

function abrir() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function operar(modo, fn) {
  const db = await abrir();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, modo);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); res(req?.result); };
    t.onerror = () => { db.close(); rej(t.error); };
  });
}

/** Guarda el PDF ({ blob, nombre, paciente }) del tipo indicado; reemplaza al anterior. */
export async function guardarReportePendiente(tipo, { blob, nombre, paciente }) {
  try {
    await operar('readwrite', (st) => st.put({ blob, nombre, paciente: paciente || '', fecha: Date.now() }, tipo));
    return true;
  } catch {
    return false; // navegador sin IndexedDB (p. ej. modo privado estricto): se navega sin guardar
  }
}

/** Devuelve el PDF pendiente vigente del tipo, o null. */
export async function leerReportePendiente(tipo) {
  try {
    const v = await operar('readonly', (st) => st.get(tipo));
    if (!v?.blob) return null;
    if (Date.now() - (v.fecha || 0) > VIGENCIA_MS) {
      await borrarReportePendiente(tipo);
      return null;
    }
    return v;
  } catch {
    return null;
  }
}

export async function borrarReportePendiente(tipo) {
  try { await operar('readwrite', (st) => st.delete(tipo)); } catch {}
}

/**
 * Al abrir un reporte, si hay uno generado antes (tipo), pone su paciente en el campo
 * de nombre cuando este sigue vacío. Así el segundo reporte —y su link— salen con el
 * nombre del paciente y no vacíos.
 *   usePacienteDeReportePrevio('enmg', setNombrePaciente);
 * setValor debe aceptar una función (como el set de useState).
 */
export function usePacienteDeReportePrevio(tipo, setValor) {
  const hecho = useRef(false);
  useEffect(() => {
    if (hecho.current) return;
    hecho.current = true;
    leerReportePendiente(tipo).then((p) => {
      const paciente = String(p?.paciente || '').trim();
      if (paciente) setValor((actual) => (String(actual || '').trim() ? actual : paciente));
    });
  }, [tipo, setValor]);
}

/**
 * Para la pantalla que RECIBE un reporte previo (tipo = el que se espera encontrar).
 *   const previo = useReportePrevio('enmg');
 *   if (await previo.buscar()) → abrir Link con previo.archivosPrevios
 */
export function useReportePrevio(tipo) {
  const [previo, setPrevio] = useState(null);
  const buscar = useCallback(async () => {
    const p = await leerReportePendiente(tipo);
    setPrevio(p);
    return p;
  }, [tipo]);
  const descartar = useCallback(async () => {
    await borrarReportePendiente(tipo);
    setPrevio(null);
  }, [tipo]);
  return {
    previo,
    buscar,
    descartar,
    archivosPrevios: previo ? [{ nombre: previo.nombre, blob: previo.blob, paciente: previo.paciente }] : [],
  };
}
