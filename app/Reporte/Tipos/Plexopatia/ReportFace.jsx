'use client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useRef, useState } from 'react';
import ExportBar from './MenuBotones';
import TranslateButton from '../../../components/ReportTemplate/TranslateButton';
import { useLanguage } from '@/src/context/LanguageContext';
import { t, tr, trSection, joinConY as joinConYi18n } from '@/lib/i18n/translate';
import { ui } from '@/lib/i18n/ui';
import { getReportStrings } from '@/lib/i18n/reportStrings';
import './Style.css';
import { usePacienteDeReportePrevio } from '@/lib/reportePendiente';

/* ─── i18n ───────────────────────────────────────────────────────────────────
 * El español sigue siendo la identidad interna (`op.n`, `value`, llaves de
 * overlays, nombres de paso): NO se traduce. Solo se traduce lo que se
 * muestra (botones, títulos, texto del reporte, Lista).
 * Ver PLAN_TRADUCCION_REPORTES_WEB.md.
 */
const STR = getReportStrings('plexopatia');

/* ─── Galería de tablas ─────────────────────────────────────────────────── */
const TABLAS_URL = 'https://backendmedxpro-tef2.onrender.com/pdfEducacion/Tablas';
const TABLAS = [
  { id: 'CRITERIOS DE LAMBERT PARA DESMIELINIZACIÓN',                                       file: 'LAMBERT_DESMIELINIZACION.png' },
  { id: 'CRITERIOS CIDP AANEM',                                                              file: 'CRITERIOS_CIDP_AANEM.png' },
  { id: 'CRITERIOS DE LAMBERT ESCLEROSIS LATERAL AMIOTRÓFICA',                              file: 'LAMBERT_ESCLEROSIS_LT.png' },
  { id: 'CRITERIOS DE AWAJI 2008 (DOMINIO)',                                                file: 'CRITERIOS _AWAJI_2008_1.png' },
  { id: 'CRITERIOS DE AWAJI 2008 (CATEGORÍA)',                                              file: 'CRITERIOS _AWAJI_2008_2.png' },
  { id: 'COMPARACIÓN EL ESCORIAL / AWAJI 2008',                                             file: 'COMPARACION_ESCORIAL.png' },
  { id: 'CRITERIOS POLINEUROPATÍA DESMIELINIZANTE/AXONAL',                                  file: 'POLINEUROPATIA_DESMIELINIZANTE.png' },
  { id: 'PATRONES DE DISTRIBUCIÓN EN POLINEUROPATÍA',                                       file: 'DISTRIBUCION_POLI.png' },
  { id: 'CUANTIFICACIÓN DE POLINEUROPATÍAS',                                                file: 'CUANTIFICACION_POLI.png' },
  { id: 'HALLAZGOS ELECTROFISIOLÓGICOS EN RADICULOPATÍA',                                   file: 'ELECTROFISIOLOGICOS_RADI.png' },
  { id: 'HALLAZGOS ELECTROFISIÓLOGICOS EVOLUTIVOS EN RADICULOPATÍA',                        file: 'EVOLUTIVOS_RADI.png' },
  { id: 'HALLAZGOS NEUROGRÁFICOS EN MIOPATÍAS',                                             file: 'NEUROGRAFICO_MIO.png' },
  { id: 'HALLAZGOS MIOGRÁFICOS EN MIOPATÍAS',                                               file: 'MIOGRAFICOS_MIO.png' },
  { id: 'HALLAZGOS DIFERENCIALES POR TIPOS DE MIOPATÍAS',                                  file: 'TIPOS_MIOPATIAS.png' },
  { id: 'COMPARACIÓN MIOPATÍA/RADICULOPATÍA/UNIÓN NEUROMUSCULAR',                           file: 'COMPARACION.png' },
  { id: 'SEVERIDAD EN MIOPATÍA',                                                            file: 'SEVERIDAD_MIO.png' },
  { id: 'GRAVEDAD POR DECREMENTO ELECTROFISIOLÓGICO EN MIASTENIA GRAVIS',                   file: 'DECREMENTO_ELEC.png' },
  { id: 'GRAVEDAD POR SFEMG ELECTROFISIOLÓGICO EN MIASTENIA GRAVIS',                        file: 'SFEMG_ELEC.png' },
  { id: 'COORRELACIÓN DE PRUEBAS ELECTROFISIOLOGICAS/DATOS CLÍNICOS EN MIASTENIA GRAVIS',   file: 'PRUEBAS_ELEC.png' },
  { id: 'CLASIFICACIÓN DE GRAVEDAD EN POTENCIALES EVOCADOS SOMATOSENSORIALES Y MOTORES',    file: 'POTENCIALES_EVO.png' },
  { id: 'CLASIFICACIÓN DE GRAVEDAD EN POTENCIALES EVOCADOS VISUALES',                       file: 'POTENCIALES_VISUALES.png' },
  { id: 'CLASIFICACIÓN DE GRAVEDAD EN POTENCIALES EVOCADOS AUDITIVOS',                      file: 'POTENCIALES_AUD.png' },
  { id: 'PRONÓSTICO ASOCIADO A POTENCIALES EVOCADOS',                                       file: 'PRONOSTICO_ASOCIADO.png' },
  { id: 'SEVERIDAD POTENCIALES EVOCADOS MULTIMODALES',                                      file: 'EVO_MULTIMODALES.png' },
  { id: 'INTERPRETACIÓN POTENCIALES EVOCADOS SOMATOSENSORIALES MS',                         file: 'SOMATOSENSORIALES_MS.png' },
  { id: 'INTERPRETACIÓN POTENCIALES EVOCADOS SOMATOSENSORIALES MI',                         file: 'SOMATOS_MI.png' },
  { id: 'MIOPATÍAS DISTALES',                                                               file: 'MIOPATIAS_DISTAL.png' },
  { id: 'SÍNDROMES DE LESIÓN COMBINADA A PARES CRANEALES',                                  file: 'PARES_CRANEALES.png' },
  { id: 'PRONÓSTICO EN NERVIO FACIAL DE ACUERDO CON EL DÉFICIT AXONAL',                     file: 'DEFICIT_AXONAL.png' },
  { id: 'EVOLUCION EN NERVIO FACIAL DE ACUERDO CON EL DÉFICIT AXONAL',                      file: 'DEFICIT_AXONAL2.png' },
  { id: 'COORRELACIÓN DE TIEMPO DE EVOLUCIÓN EN PLEXOPATÍAS',                               file: 'EVOLUCION_PLEXO.png' },
  { id: 'PATRONES ELECTROFISIOLÓGICOS EN NEUROPATÍA',                                       file: 'PATRONES_NEURO.png' },
  { id: 'CRITERIOS ELECTROFISIOLÓGICOS DE DESMIELINIZACIÓN',                                file: 'ELECTROFISIOLOGICOS_DES.png' },
  { id: 'CRITERIOS DIAGNÓSTICOS ELECTROFISIOLÓGICOS PARA AIDP',                             file: 'CRITERIOS_AIDP.png' },
  { id: 'DIFERENCIAS ELECTROFISIOLÓGICAS EN POLINEUROPATÍAS',                               file: 'DIFERENCIAS_POLI.png' },
  { id: 'AANEM CRITERIOS PARA NEUROPATÍAS POR ATRAPAMIENTO',                                file: 'ATRAPAMIENTO.png' },
  { id: 'CLASIFICACIÓN DE SEDDON Y SUNDERLAND',                                             file: 'Tabla38.png' },
  { id: 'POLINEUROPATÍAS DESMIELINIZANTES',                                                 file: 'Tabla39.png' },
  { id: 'SÍNDROME DEL TÚNEL DEL CARPO – PADUA',                                             file: 'Tabla40.png' },
  { id: 'SÍNDROME DEL TÚNEL DEL CARPO – CANTERBURY',                                        file: 'Tabla41.png' },
  { id: 'SÍNDROME DEL TÚNEL DEL CARPO – HIRANI',                                            file: 'Tabla42.png' },
  { id: 'CRITERIOS DE LAMBERT PARA DESMIELINIZACIÓN',                                       file: 'Tabla43.png' },
  { id: 'CRITERIOS CIDP AANEM',                                                              file: 'Tabla44.png' },
  { id: 'ELA / ALS — GOLD COAST 2020',                                                       file: 'ELA_ALS.png' },
  { id: 'SÍNDROME DE GUILLAIN-BARRÉ — EAN/PNS 2023',                                         file: 'SINDROME_GUILLAIN.png' },
  { id: 'NEUROPATÍA MOTORA MULTIFOCAL (MMN) — EFNS/PNS 2010',                                file: 'NEUROPATIA_MOTORA.png' },
];

function GaleriaTablas({ onSelect, onClose }) {
  const { lang } = useLanguage();
  const [busqueda, setBusqueda] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);
  const filtradas = TABLAS.filter(t => t.id.toLowerCase().includes(busqueda.toLowerCase()));
  return (
    <>
      <div style={{ position:'fixed', inset:0, zIndex:10100, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
        <div style={{ background:'#2a2a2a', borderRadius:14, width:'100%', maxWidth:480, maxHeight:'85vh', display:'flex', flexDirection:'column', border:'1px solid rgba(255,255,255,0.1)', overflow:'hidden' }}>
          <div style={{ padding:'18px 20px 12px', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
            <h3 style={{ color:'#fff', fontSize:17, fontWeight:700, margin:'0 0 12px', textAlign:'center' }}>{t(ui.seleccionaImagen, lang)}</h3>
            <input type="text" value={busqueda} onChange={e=>setBusqueda(e.target.value)} placeholder={t(ui.buscarImagen, lang)} autoFocus
              style={{ width:'100%', boxSizing:'border-box', background:'#444', border:'none', borderRadius:8, padding:'10px 14px', color:'#fff', fontSize:14, outline:'none' }} />
          </div>
          <div style={{ flex:1, overflowY:'auto' }}>
            {filtradas.length === 0
              ? <p style={{ color:'rgba(255,255,255,0.4)', fontStyle:'italic', padding:20, textAlign:'center', margin:0 }}>{t(ui.sinResultados, lang)}</p>
              : filtradas.map((tabla,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', borderBottom:'1px solid rgba(255,255,255,0.07)' }}
                    onMouseEnter={e=>e.currentTarget.style.background='rgba(249,115,22,0.12)'}
                    onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                  >
                    <button onClick={() => onSelect(`${TABLAS_URL}/${tabla.file}`)}
                      style={{ flex:1, textAlign:'left', padding:'14px 20px', background:'transparent', border:'none', color:'#fff', fontSize:14, cursor:'pointer' }}
                    >{tabla.id}</button>
                    <button onClick={() => setPreviewUrl(`${TABLAS_URL}/${tabla.file}`)}
                      title={t(ui.vistaPrevia, lang)}
                      style={{ flexShrink:0, marginRight:12, background:'transparent', border:'none', cursor:'pointer', padding:6, borderRadius:6, display:'flex', alignItems:'center', justifyContent:'center', color:'rgba(255,255,255,0.45)' }}
                      onMouseEnter={e=>{ e.stopPropagation(); e.currentTarget.style.color='#f97316'; }}
                      onMouseLeave={e=>{ e.stopPropagation(); e.currentTarget.style.color='rgba(255,255,255,0.45)'; }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    </button>
                  </div>
                ))
            }
          </div>
          <div style={{ padding:'12px 20px', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
            <button onClick={onClose} style={{ width:'100%', padding:'11px 0', borderRadius:10, border:'none', background:'#f97316', color:'#fff', fontWeight:700, fontSize:15, cursor:'pointer' }}>{t(ui.cerrar, lang)}</button>
          </div>
        </div>
      </div>

      {previewUrl && (
        <div onClick={() => setPreviewUrl(null)}
          style={{ position:'fixed', inset:0, zIndex:10200, background:'rgba(0,0,0,0.88)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div onClick={e=>e.stopPropagation()} style={{ position:'relative', maxWidth:'90vw', maxHeight:'85vh', display:'flex', flexDirection:'column', alignItems:'center', gap:14 }}>
            <img src={previewUrl} alt={t(ui.vistaPrevia, lang)}
              style={{ maxWidth:'100%', maxHeight:'75vh', objectFit:'contain', borderRadius:10, boxShadow:'0 8px 40px rgba(0,0,0,0.7)', border:'1px solid rgba(255,255,255,0.12)' }} />
            <div style={{ display:'flex', gap:12 }}>
              <button onClick={() => setPreviewUrl(null)}
                style={{ padding:'9px 24px', borderRadius:8, border:'1px solid rgba(255,255,255,0.2)', background:'rgba(255,255,255,0.08)', color:'#fff', fontSize:14, cursor:'pointer', fontWeight:600 }}>
                {t(ui.cerrarPreview, lang)}
              </button>
              <button onClick={() => { onSelect(previewUrl); setPreviewUrl(null); }}
                style={{ padding:'9px 24px', borderRadius:8, border:'none', background:'#f97316', color:'#fff', fontSize:14, cursor:'pointer', fontWeight:600 }}>
                {t(ui.seleccionarTabla, lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ─── Crop modal ─────────────────────────────────────────────────────────── */
function CropModal({ src, onConfirm, onClose }) {
  const { lang } = useLanguage();
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const [sel, setSel] = useState(null);
  const [drawing, setDrawing] = useState(false);
  const startRef = useRef({ x:0, y:0 });
  const getRelPos = (e, el) => { const r = el.getBoundingClientRect(); return { x: e.clientX-r.left, y: e.clientY-r.top }; };
  const onMouseDown = (e) => { const pos = getRelPos(e, overlayRef.current); startRef.current=pos; setSel({ x:pos.x, y:pos.y, w:0, h:0 }); setDrawing(true); };
  const onMouseMove = (e) => { if (!drawing) return; const pos = getRelPos(e, overlayRef.current); setSel({ x:Math.min(startRef.current.x,pos.x), y:Math.min(startRef.current.y,pos.y), w:Math.abs(pos.x-startRef.current.x), h:Math.abs(pos.y-startRef.current.y) }); };
  const onMouseUp = () => setDrawing(false);
  const applyCrop = () => {
    if (!sel || sel.w < 5 || sel.h < 5) { onClose(); return; }
    const img = imgRef.current; const overlay = overlayRef.current;
    const scaleX = img.naturalWidth/overlay.clientWidth; const scaleY = img.naturalHeight/overlay.clientHeight;
    const canvas = canvasRef.current;
    canvas.width = sel.w*scaleX; canvas.height = sel.h*scaleY;
    canvas.getContext('2d').drawImage(img, sel.x*scaleX, sel.y*scaleY, sel.w*scaleX, sel.h*scaleY, 0, 0, canvas.width, canvas.height);
    onConfirm(canvas.toDataURL('image/png'));
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:10200, background:'rgba(0,0,0,0.9)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:16 }}>
      <p style={{ color:'#fff', fontSize:13, marginBottom:10 }}>{t(ui.recorteInstrucciones, lang)}</p>
      <div ref={overlayRef} onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}
        style={{ position:'relative', cursor:'crosshair', maxWidth:'90vw', maxHeight:'70vh', userSelect:'none' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={imgRef} src={src} alt="crop" draggable={false} style={{ display:'block', maxWidth:'90vw', maxHeight:'70vh', objectFit:'contain' }} />
        {sel && sel.w > 2 && sel.h > 2 && (
          <div style={{ position:'absolute', left:sel.x, top:sel.y, width:sel.w, height:sel.h, border:'2px dashed #f97316', background:'rgba(249,115,22,0.15)', pointerEvents:'none' }} />
        )}
      </div>
      <canvas ref={canvasRef} style={{ display:'none' }} />
      <div style={{ display:'flex', gap:12, marginTop:16 }}>
        <button onClick={applyCrop} style={{ padding:'9px 28px', borderRadius:10, border:'none', background:'#f97316', color:'#fff', fontWeight:700, fontSize:14, cursor:'pointer' }}>{t(ui.aplicarRecorte, lang)}</button>
        <button onClick={onClose} style={{ padding:'9px 28px', borderRadius:10, border:'1px solid rgba(255,255,255,0.2)', background:'transparent', color:'#fff', fontSize:14, cursor:'pointer' }}>{t(ui.cancelar, lang)}</button>
      </div>
    </div>
  );
}

/* ─── limpiarTextoReporte ────────────────────────────────────────────────── */
function limpiarTextoReporte(s) {
  if (!s) return '';
  return s.split('\n\n').map(parrafo => {
    let t = parrafo.replace(/[ \t]+/g, ' ').trim();
    t = t.replace(/\s+([.,;:])/g, '$1');
    if (!t) return '';
    t = t[0].toUpperCase() + t.slice(1);
    // Capitalize first letter after a sentence-ending period + space
    t = t.replace(/([.!?])\s+([a-záéíóúüñ])/g, (_, p, c) => `${p} ${c.toUpperCase()}`);
    if (!/[.!?]$/.test(t)) t += '.';
    return t;
  }).filter(Boolean).join('\n\n');
}

/* ─── Overlay keys (public folder: /PlexopatiaImg/) ─────────────────────── */
const OVERLAYS_PLEXO = {
  'IzquierdoIMG':   '/PlexopatiaImg/PlcervicalIZQ.png',
  'DerechoIMG':     '/PlexopatiaImg/PlCervicalDec.png',
  'ImgTroncosDrc':  '/PlexopatiaImg/TroncoSpD.png',
  'ImgTroncosIzq':  '/PlexopatiaImg/TroncoSpIzq.png',
  'ImgTroncoMdDrc': '/PlexopatiaImg/TroncoMdD.png',
  'ImgTroncoMdIzq': '/PlexopatiaImg/TroncoMdIzq.png',
  'ImgTroncoInDrc': '/PlexopatiaImg/TroncoInD.png',
  'ImgTroncoInIzq': '/PlexopatiaImg/TroncoInIzq.png',
  'ImgTroncoSpBlt': '/PlexopatiaImg/TroncoSpBl.png',
  'ImgTroncoMdBlt': '/PlexopatiaImg/TroncoMdBl.png',
  'ImgTroncoInBlt': '/PlexopatiaImg/TroncoInBl.png',
  'CordonLtD':      '/PlexopatiaImg/CordonLtD.png',
  'CordonMdD':      '/PlexopatiaImg/CordonMdD.png',
  'CordonPsD':      '/PlexopatiaImg/CordonPsD.png',
  'CordonLtIzq':    '/PlexopatiaImg/CordonLtIzq.png',
  'CordonMdIzq':    '/PlexopatiaImg/CordonMdIzq.png',
  'CordonPsIzq':    '/PlexopatiaImg/CordonPsIzq.png',
  'CordonLtBlt':    '/PlexopatiaImg/CordonLtBlt.png',
  'CordonMdBlt':    '/PlexopatiaImg/CordonMdBlt.png',
  'CordonPsBlt':    '/PlexopatiaImg/CordonPsBlt.png',
  'LumbosacroDrc':  '/PlexopatiaImg/LumbosacroD.png',
  'LumbosacroIzq':  '/PlexopatiaImg/LumbosacroIzq.png',
  'LumbosacroBlt':  '/PlexopatiaImg/LumbosacroBlt.png',
  'LumbarDrc':      '/PlexopatiaImg/PxLumbarD.png',
  'LumbarIzq':      '/PlexopatiaImg/PxLumbarIzq.png',
  'LumbarBlt':      '/PlexopatiaImg/LumbarBlt.png',
  'TcLumbosDrc':    '/PlexopatiaImg/TcLumbosacroD.png',
  'TcLumbosIzq':    '/PlexopatiaImg/TcLumbosacroIzq.png',
  'TcLumbosBlt':    '/PlexopatiaImg/TcLumbosacroBlt.png',
  'SacroDrc':       '/PlexopatiaImg/SacroD.png',
  'SacroIzq':       '/PlexopatiaImg/SacroIzq.png',
  'SacroBlt':       '/PlexopatiaImg/SacroBlt.png',
  'IliohipoDrc':    '/PlexopatiaImg/IliohipoD.png',
  'IliohipoIzq':    '/PlexopatiaImg/IliohipoIzq.png',
  'IliohipoBlt':    '/PlexopatiaImg/IliohipoBlt.png',
  'FemoroDrc':      '/PlexopatiaImg/FemoroD.png',
  'FemoroIzq':      '/PlexopatiaImg/FemoroIzq.png',
  'FemoroBlt':      '/PlexopatiaImg/FemoroBlt.png',
  'PudendoDrc':     '/PlexopatiaImg/PudendoD.png',
  'PudendoIzq':     '/PlexopatiaImg/PudendoIzq.png',
};

/* ─── joinConY ───────────────────────────────────────────────────────────── */
function joinConY(arr) {
  if (arr.length === 0) return '';
  if (arr.length === 1) return arr[0];
  const last = arr[arr.length - 1];
  const conj = last.trim().toLowerCase().startsWith('i') ? ' e ' : ' y ';
  if (arr.length === 2) return arr[0] + conj + arr[1];
  return arr.slice(0, -1).join(', ') + conj + last;
}

/* ─── Texto de selección múltiple (raíces, divisiones, troncos, cordones) ────
 * La selección se guarda en español (`multi: { kind, nombres }`) y el texto se
 * arma al mostrar, porque en inglés cambia el orden:
 *   "troncos superior y medio" → "superior and middle trunks".
 * En español produce EXACTAMENTE el mismo texto que antes.
 */
const nombreEn = (x) => trSection(STR, 'nombres', x, 'en');
// En cordones, "Medio" es el cordón medial (en troncos sí es "middle").
const CORDON_EN = { Medio: 'medial' };

function textoMulti(multi, lang) {
  const { kind, nombres } = multi;
  const uno = nombres.length === 1;
  if (lang !== 'en') {
    if (kind === 'tronco') return `${uno ? 'tronco' : 'troncos'} ${joinConY(nombres.map(x => x.toLowerCase()))}`;
    if (kind === 'cordon') return `${uno ? 'cordón' : 'cordones'} ${joinConY(nombres.map(x => x.toLowerCase()))}`;
    return joinConY(nombres);
  }
  if (kind === 'tronco') return `${joinConYi18n(nombres.map(x => nombreEn(x).toLowerCase()), 'en')} ${uno ? 'trunk' : 'trunks'}`;
  if (kind === 'cordon') return `${joinConYi18n(nombres.map(x => (CORDON_EN[x] ?? nombreEn(x)).toLowerCase()), 'en')} ${uno ? 'cord' : 'cords'}`;
  return joinConYi18n(nombres.map(nombreEn), 'en');
}

/* ─── Step UI helpers ────────────────────────────────────────────────────── */
function StepTitle({ children }) {
  return <p className="text-orange-400 text-xs font-bold tracking-widest mb-3 mt-1 uppercase">{children}</p>;
}

function CBtn({ label, onClick }) {
  return (
    <button onClick={onClick}
      className="w-full text-left px-4 py-2.5 mb-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-orange-500 hover:border-orange-500 text-white text-sm font-medium transition-all">
      {label}
    </button>
  );
}

function MultiBtn({ label, selected, onClick }) {
  return (
    <button onClick={onClick}
      className={`w-full text-left px-4 py-2.5 mb-1.5 rounded-lg border text-sm font-medium transition-all
        ${selected ? 'bg-orange-500/30 border-orange-500 text-white' : 'border-white/10 bg-white/5 hover:bg-orange-500 hover:border-orange-500 text-white'}`}>
      {label}
    </button>
  );
}

function NavRow({ onBack, onReset, onPdf }) {
  const { lang } = useLanguage();
  const circleBase = {
    width: 44, height: 44, borderRadius: '50%',
    border: '1.5px solid #ff4500',
    background: '#000',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', flexShrink: 0, transition: 'background 0.15s',
    padding: 0, position: 'relative',
  };
  const tooltipStyle = {
    position: 'absolute', top: 'calc(100% + 6px)', left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(30,30,30,0.95)', color: '#fff',
    fontSize: 11, whiteSpace: 'nowrap',
    padding: '3px 8px', borderRadius: 4,
    pointerEvents: 'none', opacity: 0, transition: 'opacity 0.15s',
    zIndex: 99999, border: '1px solid rgba(255,69,0,0.4)',
  };
  const showTip = e => { const t = e.currentTarget.querySelector('.nav-tip'); if (t) t.style.opacity = '1'; };
  const hideTip = e => { const t = e.currentTarget.querySelector('.nav-tip'); if (t) t.style.opacity = '0'; };
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
      <button onClick={onBack}
        style={circleBase}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,69,0,0.15)'; showTip(e); }}
        onMouseLeave={e => { e.currentTarget.style.background = '#000'; hideTip(e); }}>
        <img src="/I_Out_white.svg" alt={t(ui.regresar, lang)} style={{ width: '75%', height: '75%', objectFit: 'contain' }} />
        <span className="nav-tip" style={tooltipStyle}>{t(ui.regresar, lang)}</span>
      </button>
      <button onClick={onReset}
        style={circleBase}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,69,0,0.15)'; showTip(e); }}
        onMouseLeave={e => { e.currentTarget.style.background = '#000'; hideTip(e); }}>
        <img src="/I_Repeat_white.svg" alt={t(ui.refrescar, lang)} style={{ width: '75%', height: '75%', objectFit: 'contain' }} />
        <span className="nav-tip" style={tooltipStyle}>{t(ui.refrescar, lang)}</span>
      </button>
      {onPdf && (
        <button onClick={onPdf}
          style={{ ...circleBase, background: '#FF6B00', border: '1.5px solid #FF6B00', boxShadow: '0 2px 8px rgba(0,0,0,0.35)' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#e05e00'; showTip(e); }}
          onMouseLeave={e => { e.currentTarget.style.background = '#FF6B00'; hideTip(e); }}>
          <span style={{ color: '#fff', fontSize: 13, fontWeight: 'bold', letterSpacing: 0.5 }}>PDF</span>
          <span className="nav-tip" style={tooltipStyle}>{t(ui.exportarPdf, lang)}</span>
        </button>
      )}
    </div>
  );
}

function SiguienteBtn({ disabled, onClick }) {
  const { lang } = useLanguage();
  return (
    <button onClick={onClick} disabled={disabled}
      className={`w-full mt-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all
        ${disabled ? 'bg-white/10 text-white/30 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}>
      {t(ui.siguienteFlecha, lang)}
    </button>
  );
}

/* ─── Catálogo de símbolos ──────────────────────────────────────────────── */
const SIMBOLOS = [
  { grupo: 'Círculos Rojos',  items: [
    { label: 'Rojo 1',     src: '/assets/Simbolos/S_Circulo Rojo XS (4px).png' },
    { label: 'Rojo 2',      src: '/assets/Simbolos/S_Circulo Rojo S.png' },
    { label: 'Rojo 3',   src: '/assets/Simbolos/S_Circulo Rojo Intermedio (5.1px).png' },
    { label: 'Rojo 4',     src: '/assets/Simbolos/S_Circulo Rojo XL.png' },
  ]},
  { grupo: 'Cruces',          items: [
    { label: 'Cruz 1',      src: '/assets/Simbolos/S_Cruz 1.png' },
    { label: 'Cruz 2',      src: '/assets/Simbolos/S_Cruz 2.png' },
    { label: 'Cruz 3',      src: '/assets/Simbolos/S_Cruz 3.png' },
    { label: 'Cruz 4',      src: '/assets/Simbolos/S_Cruz 4.png' },
  
  ]},
  { grupo: 'Cruces Rojas',    items: [
    { label: 'Cruz R01',    src: '/assets/Simbolos/S_Cruz_Rojo01.png' },
    { label: 'Cruz R02',    src: '/assets/Simbolos/S_Cruz_Rojo02.png' },
    { label: 'Cruz R03',    src: '/assets/Simbolos/S_Cruz_Rojo03.png' },
    { label: 'Cruz R04',    src: '/assets/Simbolos/S_Cruz_Rojo04.png' },
  ]},
  { grupo: 'Otros',           items: [
    { label: 'ZigZag',      src: '/assets/Simbolos/S_ZigZag.png' },
    { label: 'ZigZag 2',    src: '/assets/Simbolos/S_ZigZag2.png' },
    { label: 'Inching 1',   src: '/assets/Simbolos/S_Inching 1.png' },
    { label: 'Inching 2',   src: '/assets/Simbolos/S_Inching 2.png' },
    { label: 'Inching 3',   src: '/assets/Simbolos/S_Inching 3.png' },
  ]},
];

/* ─── MAIN COMPONENT ────────────────────────────────────────────────────── */
export default function ReportFace() {
  const { data: session } = useSession();
  const router = useRouter();
  const { lang } = useLanguage();

  // Solo DISPLAY: el valor en español sigue siendo la identidad interna.
  const dT = (titulo) => trSection(STR, 'titulos', titulo, lang); // títulos de paso / Lista
  const dN = (nombre) => trSection(STR, 'nombres', nombre, lang); // texto de botones

  /* ── State ── */
  const [step, setStep]           = useState('Plexo');
  const [conclusions, setConclusions] = useState([]);
  const [multiSel, setMultiSel]   = useState([]);
  const [activeOv, setActiveOv]   = useState([]);
  const [ovHist, setOvHist]       = useState([]);
  const [plexoTipo, setPlexoTipo] = useState('');
  const [ladoKey, setLadoKey]     = useState('');
  const [activeTab, setActiveTab] = useState('reporte');
  const [nombrePaciente, setNombrePaciente] = useState('');
  // Si se viene del ENMG, el nombre del paciente se rellena con el del ENMG generado
  usePacienteDeReportePrevio('enmg', setNombrePaciente);
  const [figuras, setFiguras]     = useState([]);
  const [imgLista, setImgLista]   = useState(null);
  const [comentarioLista, setComentarioLista] = useState('');
  const [showGaleria, setShowGaleria] = useState(false);
  const [showComentarioModal, setShowComentarioModal] = useState(false);
  const [comentarioTemp, setComentarioTemp] = useState('');
  const [pdfOpen, setPdfOpen]     = useState(false);
  const [cropState, setCropState] = useState(null);
  const [textoEditado, setTextoEditado] = useState('');
  const [editadoManual, setEditadoManual] = useState(false);
  const [showSimbolos, setShowSimbolos] = useState(false);
  const [ctxMenu, setCtxMenu] = useState(null); // { id, x, y, isSymbol }
  const laminaRef = useRef(null);

  /* ── Overlay helpers ── */
  const addOverlays = useCallback((ids) => {
    setActiveOv(p => [...p, ...ids.filter(i => !p.includes(i))]);
    setOvHist(h => [...h, ids]);
  }, []);

  const removeLastOverlayGroup = useCallback(() => {
    setOvHist(h => {
      if (!h.length) return h;
      const last = h[h.length - 1];
      setActiveOv(p => p.filter(k => !last.includes(k)));
      return h.slice(0, -1);
    });
  }, []);

  /* ── Conclusion helpers ── */
  const pushConclusion = useCallback((value, title, lista) =>
    setConclusions(prev => [...prev, { value, title, lista: lista ?? title }]), []);

  const popConclusion = useCallback((n = 1) =>
    setConclusions(prev => prev.slice(0, -n)), []);

  // Reemplaza o agrega una conclusión con el value dado (para actualizar en tiempo real durante multi-select)
  // `multi` (opcional): selección múltiple en español, ver textoMulti().
  const upsertConclusion = useCallback((value, title, lista, multi) =>
    setConclusions(prev => {
      const idx = prev.findIndex(c => c.value === value);
      const entry = { value, title, lista: lista ?? title, ...(multi ? { multi } : {}) };
      if (idx === -1) return [...prev, entry];
      const next = [...prev]; next[idx] = entry; return next;
    }), []);

  // Elimina la conclusión con el value dado
  const removeConclusion = useCallback((value) =>
    setConclusions(prev => prev.filter(c => c.value !== value)), []);

  /* ── Back helper: pops 1 conclusion + 1 overlay group ── */
  const goBack1 = useCallback((toStep) => {
    popConclusion(1);
    removeLastOverlayGroup();
    setStep(toStep);
    setShowSimbolos(false);
  }, [popConclusion, removeLastOverlayGroup]);

  /* ── Reset ── */
  const resetAll = useCallback(() => {
    setStep('Plexo'); setConclusions([]); setMultiSel([]);
    setActiveOv([]); setOvHist([]); setPlexoTipo(''); setLadoKey('');
    setActiveTab('reporte'); setFiguras([]);
    setImgLista(null); setComentarioLista('');
    setTextoEditado(''); setEditadoManual(false);
    setShowSimbolos(false);
  }, []);

  /* ── Texto reporte ── (reactivo al idioma; es también lo que va al PDF) */
  const textoReporte = useMemo(() =>
    limpiarTextoReporte(conclusions.map(c =>
      c.multi ? ` ${textoMulti(c.multi, lang)}` : tr(STR, c.title, lang)
    ).join('')),
    [conclusions, lang]
  );

  // Sync editable text unless manually edited
  const prevTextoRef = useRef('');
  if (!editadoManual && textoReporte !== prevTextoRef.current) {
    prevTextoRef.current = textoReporte;
    if (textoEditado !== textoReporte) setTextoEditado(textoReporte);
  }
  const textoFinal = editadoManual ? textoEditado : textoReporte;

  /* ── Lista visual ── */
  const listaVisual = useMemo(() => {
    // Construye la lista igual que la app móvil: cada step es una fila, con labels legibles
    const LABELS = {
      Plexo:'Plexo', Lado:'Lado', 'Evolución':'Evolución',
      'Ubicación':'Ubicación',
      Preganglionar_parcial:'Ubicación', Postganglionar_total:'Ubicación', Postganglionar_parcial:'Ubicación',
      Tronco:'Tronco', Cordones:'Cordones', Divisiones:'Divisiones',
      Tipo:'Tipo', Axonal:'Tipo', Mixta:'Tipo', Desmielinizante:'Tipo',
      Intensidad:'Intensidad', 'Reinervación':'Reinervación', 'Pronóstico':'Pronóstico',
    };
    // Pasos sub-ubicación que se fusionan a la entrada Ubicación
    const SUB_UBIC = new Set(['Preganglionar_parcial','Postganglionar_total','Postganglionar_parcial']);
    // `map` (español) decide la lógica de fusión; `mapUi` lleva lo que se muestra/exporta.
    const map = {};
    const mapUi = {};
    const order = [];
    const agregar = (label, v, vUi) => {
      if (map[label] !== undefined) {
        map[label] += ' ' + v;
        mapUi[label] += ' ' + vUi;
      } else {
        map[label] = v;
        mapUi[label] = vUi;
        order.push(label);
      }
    };
    for (const c of conclusions) {
      if (!c.value) continue;
      const label = LABELS[c.value] || c.value;
      let v = (c.lista ?? c.title).trim().replace(/^[,;. ]+/, '');
      if (!v) continue;
      const vUi = c.multi ? textoMulti(c.multi, lang) : tr(STR, v, lang);
      // Los sub-pasos de ubicación se fusionan con la entrada Ubicación base
      agregar(SUB_UBIC.has(c.value) ? 'Ubicación' : label, v, vUi);
    }
    // Mirror mobile: append Divisiones/Tronco/Cordones value to Ubicación row
    // and remove them as standalone rows so they don't appear twice
    const fusionados = new Set();
    if (map['Ubicación'] && /a nivel de\s*$/i.test(map['Ubicación'])) {
      const subKey = ['Tronco','Cordones','Divisiones'].find(k => map[k]);
      if (subKey) {
        map['Ubicación'] = map['Ubicación'].trimEnd() + ' ' + map[subKey];
        mapUi['Ubicación'] = mapUi['Ubicación'].trimEnd() + ' ' + mapUi[subKey];
        fusionados.add(subKey);
      }
    }
    return order.filter(k => !fusionados.has(k)).map(k => ({ k: dT(k), v: mapUi[k] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conclusions, lang]);

  /* ── Figura drag ── */
  const dragRef = useState(() => ({ active:null, startX:0, startY:0, origX:0, origY:0 }))[0];
  const agregarFigura = useCallback((tipo, src) => {
    const DISPLAY = tipo === 'symbol' ? 48 : 80;
    const rect = laminaRef.current?.getBoundingClientRect();
    const cx = rect ? (rect.width/2  - DISPLAY/2) : 60;
    const cy = rect ? (rect.height/2 - DISPLAY/2) : 60;
    const img = new window.Image();
    img.onload = () => {
      setFiguras(p => [...p, { id: Date.now()+Math.random(), src, tipo, x:cx, y:cy, nw: img.naturalWidth, nh: img.naturalHeight, dw: DISPLAY, dh: DISPLAY }]);
    };
    img.onerror = () => {
      setFiguras(p => [...p, { id: Date.now()+Math.random(), src, tipo, x:cx, y:cy, dw: DISPLAY, dh: DISPLAY }]);
    };
    img.src = src;
  }, []);
  const eliminarFigura = useCallback((id) => setFiguras(p => p.filter(f => f.id !== id)), []);
  const moverFigura    = useCallback((id, x, y) => setFiguras(p => p.map(f => f.id===id ? {...f,x,y} : f)), []);
  const rotarFigura    = useCallback((id, delta) => setFiguras(p => p.map(f => f.id===id ? {...f, rotation: ((f.rotation ?? 0) + delta + 360) % 360} : f)), []);
  const SIZE_STEP = 8;
  const SIZE_MIN  = 16;
  const SIZE_MAX  = 200;
  const redimensionarFigura = useCallback((id, delta) => setFiguras(p => p.map(f => {
    if (f.id !== id) return f;
    const newW = Math.min(SIZE_MAX, Math.max(SIZE_MIN, (f.dw ?? 48) + delta));
    const newH = (f.nw && f.nh) ? newW * (f.nh / f.nw) : Math.min(SIZE_MAX, Math.max(SIZE_MIN, (f.dh ?? 48) + delta));
    return { ...f, dw: newW, dh: newH };
  })), []);
  const ROTATE_STEP = 3;
  const onFiguraMouseDown = useCallback((e, figura) => {
    e.preventDefault();
    dragRef.active=figura.id; dragRef.startX=e.clientX; dragRef.startY=e.clientY;
    dragRef.origX=figura.x; dragRef.origY=figura.y;
    const onMove = (ev) => {
      if (!dragRef.active) return;
      const canvas = laminaRef.current;
      const maxX = canvas ? canvas.clientWidth  - 80 : 9999;
      const maxY = canvas ? canvas.clientHeight - 80 : 9999;
      moverFigura(dragRef.active,
        Math.max(0, Math.min(dragRef.origX+(ev.clientX-dragRef.startX), maxX)),
        Math.max(0, Math.min(dragRef.origY+(ev.clientY-dragRef.startY), maxY)),
      );
    };
    const onUp = () => { dragRef.active=null; window.removeEventListener('mousemove',onMove); window.removeEventListener('mouseup',onUp); };
    window.addEventListener('mousemove',onMove); window.addEventListener('mouseup',onUp);
  }, [dragRef, moverFigura, laminaRef]);

  /* ── STEP RENDERERS ── */

  const renderStep = () => {
    // ── Plexo
    if (step === 'Plexo') return (
      <div>
        <StepTitle>{dT('Plexo')}</StepTitle>
        {[
          { n:'Cervical',   t:'Plexopatía cervical',   l:'Cervical'   },
          { n:'Braquial',   t:'Plexopatía braquial',   l:'Braquial'   },
          { n:'Lumbosacro', t:'Plexopatía lumbosacra', l:'Lumbosacro' },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            setPlexoTipo(op.n); pushConclusion('Plexo', op.t, op.l); addOverlays([]);
            setStep('Lado');
          }} />
        ))}
      </div>
    );

    // ── Lado
    if (step === 'Lado') {
      const isCervical = plexoTipo === 'Cervical';
      const opts = [
        { n:'Izquierdo', t:' izquierda,', k:'Izq', img: isCervical ? 'IzquierdoIMG' : null },
        { n:'Derecho',   t:' derecha,',   k:'Drc', img: isCervical ? 'DerechoIMG'   : null },
        { n:'Bilateral', t:' bilateral,', k:'Blt', img: isCervical ? 'BilateralIMG' : null },
      ];
      // BilateralIMG expands to both
      const expandBilateral = (img) => img === 'BilateralIMG' ? ['IzquierdoIMG','DerechoIMG'] : img ? [img] : [];
      return (
        <div>
          <NavRow onBack={() => { goBack1('Plexo'); setPlexoTipo(''); }} onReset={resetAll} />
          <StepTitle>{dT('Lado')}</StepTitle>
          {opts.map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => {
              setLadoKey(op.k); pushConclusion('Lado', op.t, op.n);
              addOverlays(expandBilateral(op.img));
              setStep(plexoTipo==='Cervical' ? 'Evolucion_C' : plexoTipo==='Braquial' ? 'Evolucion_B' : 'Evolucion_L');
            }} />
          ))}
        </div>
      );
    }

    // ── Evolución Cervical
    if (step === 'Evolucion_C') return (
      <div>
        <NavRow onBack={() => { goBack1('Lado'); setLadoKey(''); }} onReset={resetAll} />
        <StepTitle>{dT('Evolución')}</StepTitle>
        {['Aguda','Subaguda','Crónica'].map(n => (
          <CBtn key={n} label={dN(n)} onClick={() => { pushConclusion('Evolución', ` ${n.toLowerCase()}`, n); addOverlays([]); setStep('Tipos'); }} />
        ))}
      </div>
    );

    // ── Evolución Braquial
    if (step === 'Evolucion_B') return (
      <div>
        <NavRow onBack={() => { goBack1('Lado'); setLadoKey(''); }} onReset={resetAll} />
        <StepTitle>{dT('Evolución')}</StepTitle>
        {['Aguda','Subaguda','Crónica'].map(n => (
          <CBtn key={n} label={dN(n)} onClick={() => { pushConclusion('Evolución', ` ${n.toLowerCase()}`, n); addOverlays([]); setStep('Ubicacion_B'); }} />
        ))}
      </div>
    );

    // ── Evolución Lumbosacro
    if (step === 'Evolucion_L') return (
      <div>
        <NavRow onBack={() => { goBack1('Lado'); setLadoKey(''); }} onReset={resetAll} />
        <StepTitle>{dT('Evolución')}</StepTitle>
        {['Aguda','Subaguda','Crónica'].map(n => (
          <CBtn key={n} label={dN(n)} onClick={() => { pushConclusion('Evolución', ` ${n.toLowerCase()}`, n); addOverlays([]); setStep('Ubicacion_L'); }} />
        ))}
      </div>
    );

    // ── Ubicación Braquial
    if (step === 'Ubicacion_B') {
      const d = ladoKey;
      const troncoImg = d==='Drc'?'TroncosDrc': d==='Izq'?'TroncosIzq':'TroncosBlt';
      const salidaImg = d==='Drc'?'ImgTroncoInDrc': d==='Izq'?'ImgTroncoInIzq':'ImgTroncoInBlt';
      const expandGroup = (k) => {
        const G = { TroncosDrc:['ImgTroncosDrc','ImgTroncoMdDrc','ImgTroncoInDrc'], TroncosIzq:['ImgTroncosIzq','ImgTroncoMdIzq','ImgTroncoInIzq'], TroncosBlt:['ImgTroncoSpBlt','ImgTroncoMdBlt','ImgTroncoInBlt'] };
        return G[k] ? G[k] : k ? [k] : [];
      };
      const opts = [
        { n:'Preganglionar total',    t:' preganglionar total',               l:'Preganglionar total a nivel',         img:troncoImg, next:'Tipos' },
        { n:'Preganglionar parcial',  t:' preganglionar parcial a nivel de',  l:'Preganglionar parcial a nivel de',    img:null,      next:'Pregang_parcial_B' },
        { n:'Postganglionar total',   t:' postganglionar total a nivel de',   l:'Postganglionar total a nivel de',     img:null,      next:'Postgang_total_B' },
        { n:'Postganglionar parcial', t:' postganglionar parcial a nivel de', l:'Postganglionar parcial a nivel de',   img:null,      next:'Postgang_parcial_B' },
        { n:'Salida torácica',        t:'  a nivel de salida torácica',       l:'Salida torácica',                    img:salidaImg, next:'Tipos' },
      ];
      return (
        <div>
          <NavRow onBack={() => goBack1('Evolucion_B')} onReset={resetAll} />
          <StepTitle>{dT('Ubicación')}</StepTitle>
          {opts.map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => {
              pushConclusion('Ubicación', op.t, op.l); addOverlays(op.img ? expandGroup(op.img) : []); setStep(op.next);
            }} />
          ))}
        </div>
      );
    }

    // ── Preganglionar parcial Braquial (multi C5-T1)
    if (step === 'Pregang_parcial_B') {
      const d = ladoKey;
      const roots = [
        { n:'C5', img: d==='Drc'?'ImgTroncosDrc':  d==='Izq'?'ImgTroncosIzq':'ImgTroncoSpBlt' },
        { n:'C6', img: d==='Drc'?'ImgTroncosDrc':  d==='Izq'?'ImgTroncosIzq':'ImgTroncoSpBlt' },
        { n:'C7', img: d==='Drc'?'ImgTroncoMdDrc': d==='Izq'?'ImgTroncoMdIzq':'ImgTroncoMdBlt' },
        { n:'C8', img: d==='Drc'?'ImgTroncoInDrc': d==='Izq'?'ImgTroncoInIzq':'ImgTroncoInBlt' },
        { n:'T1', img: d==='Drc'?'ImgTroncoInDrc': d==='Izq'?'ImgTroncoInIzq':'ImgTroncoInBlt' },
      ];
      const toggle = (n) => {
        setMultiSel(p => {
          const nuevo = p.includes(n) ? p.filter(x=>x!==n) : [...p,n];
          if (nuevo.length === 0) { removeConclusion('Preganglionar_parcial'); }
          else { const sel = joinConY(nuevo); upsertConclusion('Preganglionar_parcial', ' '+sel, sel, { kind:'lista', nombres: nuevo }); }
          // overlays en tiempo real
          const imgs = [...new Set(nuevo.map(x=>roots.find(r=>r.n===x)?.img).filter(Boolean))];
          setActiveOv(ov => { const sin = ov.filter(k => !roots.map(r=>r.img).includes(k)); return [...sin, ...imgs]; });
          return nuevo;
        });
      };
      const confirm = () => {
        if (!multiSel.length) return;
        const imgs = [...new Set(multiSel.map(n=>roots.find(r=>r.n===n)?.img).filter(Boolean))];
        setOvHist(h => [...h, imgs]);
        setMultiSel([]); setStep('Tipos');
      };
      return (
        <div>
          <NavRow onBack={() => { removeConclusion('Preganglionar_parcial'); setActiveOv(ov => ov.filter(k => !roots.map(r=>r.img).includes(k))); goBack1('Ubicacion_B'); setMultiSel([]); }} onReset={resetAll} />
          <StepTitle>{dT('Preganglionar parcial')}</StepTitle>
          <p className="text-white/40 text-xs mb-2">{t(ui.seleccionaUnoOMas, lang)}</p>
          {roots.map(r => <MultiBtn key={r.n} label={dN(r.n)} selected={multiSel.includes(r.n)} onClick={() => toggle(r.n)} />)}
          <SiguienteBtn disabled={!multiSel.length} onClick={confirm} />
        </div>
      );
    }

    // ── Postganglionar total Braquial
    if (step === 'Postgang_total_B') {
      const d = ladoKey;
      const opts = [
        { n:'Troncos (Supraclavicular)',  t:' troncos',    l:' troncos',    img: d==='Drc'?'TroncosDrc': d==='Izq'?'TroncosIzq':'TroncosBlt' },
        { n:'Divisiones (Clavicular)',    t:' divisiones', l:' divisiones', img: d==='Drc'?'CordonesDrc':d==='Izq'?'CordonesIzq':'CordonesBlt' },
        { n:'Cordones (Infraclavicular)', t:' cordones',   l:' cordones',   img: d==='Drc'?'CordonesDrc':d==='Izq'?'CordonesIzq':'CordonesBlt' },
      ];
      const GC = { CordonesDrc:['CordonLtD','CordonMdD','CordonPsD'], CordonesIzq:['CordonLtIzq','CordonMdIzq','CordonPsIzq'], CordonesBlt:['CordonLtBlt','CordonMdBlt','CordonPsBlt'],
        TroncosDrc:['ImgTroncosDrc','ImgTroncoMdDrc','ImgTroncoInDrc'], TroncosIzq:['ImgTroncosIzq','ImgTroncoMdIzq','ImgTroncoInIzq'], TroncosBlt:['ImgTroncoSpBlt','ImgTroncoMdBlt','ImgTroncoInBlt'] };
      return (
        <div>
          <NavRow onBack={() => goBack1('Ubicacion_B')} onReset={resetAll} />
          <StepTitle>{dT('Postganglionar total')}</StepTitle>
          {opts.map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => {
              pushConclusion('Postganglionar_total', op.t, op.l); addOverlays(GC[op.img]||[op.img]); setStep('Tipos');
            }} />
          ))}
        </div>
      );
    }

    // ── Postganglionar parcial Braquial
    if (step === 'Postgang_parcial_B') {
      const d = ladoKey;
      const GC = { CordonesDrc:['CordonLtD','CordonMdD','CordonPsD'], CordonesIzq:['CordonLtIzq','CordonMdIzq','CordonPsIzq'], CordonesBlt:['CordonLtBlt','CordonMdBlt','CordonPsBlt'] };
      const opts = [
        { n:'Troncos (Supraclavicular)',  t:'', img:null, next:'Troncos_B' },
        { n:'Divisiones (Clavicular)',    t:' divisiones', img:d==='Drc'?'CordonesDrc':d==='Izq'?'CordonesIzq':'CordonesBlt', next:'Tipos' },
        { n:'Cordones (Infraclavicular)', t:'', img:null, next:'Cordones_B' },
      ];
      return (
        <div>
          <NavRow onBack={() => goBack1('Ubicacion_B')} onReset={resetAll} />
          <StepTitle>{dT('Postganglionar parcial')}</StepTitle>
          {opts.map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => {
              pushConclusion('Postganglionar_parcial', op.t); addOverlays(op.img?(GC[op.img]||[op.img]):[]); setStep(op.next);
            }} />
          ))}
        </div>
      );
    }

    // ── Troncos Braquial (multi)
    if (step === 'Troncos_B') {
      const d = ladoKey;
      const troncos = [
        { n:'Superior', img: d==='Drc'?'ImgTroncosDrc': d==='Izq'?'ImgTroncosIzq':'ImgTroncoSpBlt' },
        { n:'Medio',    img: d==='Drc'?'ImgTroncoMdDrc':d==='Izq'?'ImgTroncoMdIzq':'ImgTroncoMdBlt' },
        { n:'Inferior', img: d==='Drc'?'ImgTroncoInDrc':d==='Izq'?'ImgTroncoInIzq':'ImgTroncoInBlt' },
      ];
      const toggle = (n) => {
        setMultiSel(p => {
          const nuevo = p.includes(n) ? p.filter(x=>x!==n) : [...p,n];
          if (nuevo.length === 0) { removeConclusion('Tronco'); }
          else {
            const base = nuevo.length === 1 ? 'tronco' : 'troncos';
            const sel = joinConY(nuevo.map(x=>x.toLowerCase()));
            upsertConclusion('Tronco', ` ${base} ${sel}`, `${base} ${sel}`, { kind:'tronco', nombres: nuevo });
          }
          const imgs = [...new Set(nuevo.map(x=>troncos.find(t=>t.n===x)?.img).filter(Boolean))];
          setActiveOv(ov => { const sin = ov.filter(k => !troncos.map(t=>t.img).includes(k)); return [...sin, ...imgs]; });
          return nuevo;
        });
      };
      const confirm = () => {
        if (!multiSel.length) return;
        const imgs = [...new Set(multiSel.map(n=>troncos.find(t=>t.n===n)?.img).filter(Boolean))];
        setOvHist(h => [...h, imgs]);
        setMultiSel([]); setStep('Tipos');
      };
      return (
        <div>
          <NavRow onBack={() => { removeConclusion('Tronco'); setActiveOv(ov => ov.filter(k => !troncos.map(t=>t.img).includes(k))); goBack1('Postgang_parcial_B'); setMultiSel([]); }} onReset={resetAll} />
          <StepTitle>{dT('Tronco')}</StepTitle>
          <p className="text-white/40 text-xs mb-2">{t(ui.seleccionaUnoOMas, lang)}</p>
          {troncos.map(t => <MultiBtn key={t.n} label={dN(t.n)} selected={multiSel.includes(t.n)} onClick={() => toggle(t.n)} />)}
          <SiguienteBtn disabled={!multiSel.length} onClick={confirm} />
        </div>
      );
    }

    // ── Cordones Braquial (multi)
    if (step === 'Cordones_B') {
      const d = ladoKey;
      const cordones = [
        { n:'Lateral',   img: d==='Drc'?'CordonLtD':  d==='Izq'?'CordonLtIzq':'CordonLtBlt' },
        { n:'Medio',     img: d==='Drc'?'CordonMdD':  d==='Izq'?'CordonMdIzq':'CordonMdBlt' },
        { n:'Posterior', img: d==='Drc'?'CordonPsD':  d==='Izq'?'CordonPsIzq':'CordonPsBlt' },
      ];
      const toggle = (n) => {
        setMultiSel(p => {
          const nuevo = p.includes(n) ? p.filter(x=>x!==n) : [...p,n];
          if (nuevo.length === 0) { removeConclusion('Cordones'); }
          else {
            const base = nuevo.length === 1 ? 'cordón' : 'cordones';
            const sel = joinConY(nuevo.map(x=>x.toLowerCase()));
            upsertConclusion('Cordones', ` ${base} ${sel}`, `${base} ${sel}`, { kind:'cordon', nombres: nuevo });
          }
          const imgs = [...new Set(nuevo.map(x=>cordones.find(c=>c.n===x)?.img).filter(Boolean))];
          setActiveOv(ov => { const sin = ov.filter(k => !cordones.map(c=>c.img).includes(k)); return [...sin, ...imgs]; });
          return nuevo;
        });
      };
      const confirm = () => {
        if (!multiSel.length) return;
        const imgs = [...new Set(multiSel.map(n=>cordones.find(c=>c.n===n)?.img).filter(Boolean))];
        setOvHist(h => [...h, imgs]);
        setMultiSel([]); setStep('Tipos');
      };
      return (
        <div>
          <NavRow onBack={() => { removeConclusion('Cordones'); setActiveOv(ov => ov.filter(k => !cordones.map(c=>c.img).includes(k))); goBack1('Postgang_parcial_B'); setMultiSel([]); }} onReset={resetAll} />
          <StepTitle>{dT('Cordones')}</StepTitle>
          <p className="text-white/40 text-xs mb-2">{t(ui.seleccionaUnoOMas, lang)}</p>
          {cordones.map(c => <MultiBtn key={c.n} label={dN(c.n)} selected={multiSel.includes(c.n)} onClick={() => toggle(c.n)} />)}
          <SiguienteBtn disabled={!multiSel.length} onClick={confirm} />
        </div>
      );
    }

    // ── Ubicación Lumbosacro
    if (step === 'Ubicacion_L') {
      const d = ladoKey;
      const lsImg = d==='Drc'?'LumbosacroDrc':d==='Izq'?'LumbosacroIzq':'LumbosacroBlt';
      const opts = [
        { n:'Preganglionar total',    t:' preganglionar total',               l:'Preganglionar total',              img:lsImg, next:'Tipos' },
        { n:'Preganglionar parcial',  t:' preganglionar parcial a nivel de',  l:'Preganglionar parcial a nivel de', img:null,  next:'Divisiones_L' },
        { n:'Postganglionar total',   t:' postganglionar total',              l:'Postganglionar total',             img:lsImg, next:'Tipos' },
        { n:'Postganglionar parcial', t:' postganglionar parcial a nivel de', l:'Postganglionar parcial a nivel de',img:null,  next:'Postgang_parcial_L' },
      ];
      return (
        <div>
          <NavRow onBack={() => goBack1('Evolucion_L')} onReset={resetAll} />
          <StepTitle>{dT('Ubicación')}</StepTitle>
          {opts.map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => {
              pushConclusion('Ubicación', op.t, op.l); addOverlays(op.img?[op.img]:[]); setStep(op.next);
            }} />
          ))}
        </div>
      );
    }

    // ── Divisiones Lumbosacro (multi L2-S2)
    if (step === 'Divisiones_L') {
      const d = ladoKey;
      const divs = [
        { n:'L2', img: d==='Drc'?'LumbarDrc':  d==='Izq'?'LumbarIzq':'LumbarBlt' },
        { n:'L3', img: d==='Drc'?'LumbarDrc':  d==='Izq'?'LumbarIzq':'LumbarBlt' },
        { n:'L4', img: d==='Drc'?'TcLumbosDrc':d==='Izq'?'TcLumbosIzq':'TcLumbosBlt' },
        { n:'L5', img: d==='Drc'?'TcLumbosDrc':d==='Izq'?'TcLumbosIzq':'TcLumbosBlt' },
        { n:'S1', img: d==='Drc'?'SacroDrc':   d==='Izq'?'SacroIzq':'SacroBlt' },
        { n:'S2', img: d==='Drc'?'SacroDrc':   d==='Izq'?'SacroIzq':'SacroBlt' },
      ];
      const toggle = (n) => {
        setMultiSel(p => {
          const nuevo = p.includes(n) ? p.filter(x=>x!==n) : [...p,n];
          if (nuevo.length === 0) { removeConclusion('Divisiones'); }
          else { const sel = joinConY(nuevo); upsertConclusion('Divisiones', ' '+sel, sel, { kind:'lista', nombres: nuevo }); }
          const imgs = [...new Set(nuevo.map(x=>divs.find(d=>d.n===x)?.img).filter(Boolean))];
          setActiveOv(ov => { const sin = ov.filter(k => !divs.map(d=>d.img).includes(k)); return [...sin, ...imgs]; });
          return nuevo;
        });
      };
      const confirm = () => {
        if (!multiSel.length) return;
        const imgs = [...new Set(multiSel.map(n=>divs.find(x=>x.n===n)?.img).filter(Boolean))];
        setOvHist(h => [...h, imgs]);
        setMultiSel([]); setStep('Tipos');
      };
      return (
        <div>
          <NavRow onBack={() => { removeConclusion('Divisiones'); setActiveOv(ov => ov.filter(k => !divs.map(d=>d.img).includes(k))); goBack1('Ubicacion_L'); setMultiSel([]); }} onReset={resetAll} />
          <StepTitle>{dT('Divisiones')}</StepTitle>
          <p className="text-white/40 text-xs mb-2">{t(ui.seleccionaUnoOMas, lang)}</p>
          {divs.map(d2 => <MultiBtn key={d2.n} label={dN(d2.n)} selected={multiSel.includes(d2.n)} onClick={() => toggle(d2.n)} />)}
          <SiguienteBtn disabled={!multiSel.length} onClick={confirm} />
        </div>
      );
    }

    // ── Postganglionar parcial Lumbosacro
    if (step === 'Postgang_parcial_L') {
      const d = ladoKey;
      const opts = [
        { n:'Plexo lumbar (Iliohipogástrico e Ilioinginal)',      t:' plexo lumbar (Iliohipogástrico e Ilioinginal)',      l:'a nivel de plexo lumbar (Iliohipogástrico e Ilioinginal)',      img: d==='Drc'?'IliohipoDrc':d==='Izq'?'IliohipoIzq':'IliohipoBlt' },
        { n:'Plexo lumbar (Genitocrural y Femorocutáneo lateral)',t:' plexo lumbar (Genitocrural y Femorocutáneo lateral)',l:'a nivel de plexo lumbar (Genitocrural y Femorocutáneo lateral)',img: d==='Drc'?'FemoroDrc':  d==='Izq'?'FemoroIzq':'FemoroBlt' },
        { n:'Plexo lumbar (Femoral y Obturador)',                 t:' plexo lumbar (Femoral y Obturador)',                 l:'a nivel de plexo lumbar (Femoral y Obturador)',                 img: d==='Drc'?'LumbarDrc':  d==='Izq'?'LumbarIzq':'LumbarBlt' },
        { n:'Tronco lumbosacro (Ciático menor y mayor)',          t:' tronco lumbosacro (Ciático menor y mayor)',          l:'a nivel de tronco lumbosacro (Ciático menor y mayor)',          img: d==='Drc'?'TcLumbosDrc':d==='Izq'?'TcLumbosIzq':'TcLumbosBlt' },
        { n:'Plexo sacro',                                        t:' plexo sacro',                                        l:'a nivel de plexo sacro',                                        img: d==='Drc'?'SacroDrc':   d==='Izq'?'SacroIzq':'SacroBlt' },
        { n:'Plexo pudendo',                                      t:' plexo pudendo',                                      l:'a nivel de plexo pudendo',                                      img: d==='Drc'?'PudendoDrc': d==='Izq'?'PudendoIzq':'PudendoBlt' },
      ];
      const expand = (k) => k==='PudendoBlt'?['PudendoDrc','PudendoIzq']:k?[k]:[];
      return (
        <div>
          <NavRow onBack={() => goBack1('Ubicacion_L')} onReset={resetAll} />
          <StepTitle>{dT('Postganglionar parcial')}</StepTitle>
          {opts.map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => {
              pushConclusion('Postganglionar_parcial', op.t, op.l); addOverlays(expand(op.img)); setStep('Tipos');
            }} />
          ))}
        </div>
      );
    }

    // ── Tipos
    if (step === 'Tipos') {
      // determine back step
      const lastV = conclusions[conclusions.length-1]?.value;
      const backStep = () => {
        if (plexoTipo==='Cervical') return 'Evolucion_C';
        if (lastV==='Ubicación') return plexoTipo==='Braquial'?'Ubicacion_B':'Ubicacion_L';
        if (lastV==='Postganglionar_total') return 'Postgang_total_B';
        if (lastV==='Postganglionar_parcial') return plexoTipo==='Braquial'?'Postgang_parcial_B':'Postgang_parcial_L';
        if (lastV==='Preganglionar_parcial') return 'Pregang_parcial_B';
        if (lastV==='Tronco') return 'Troncos_B';
        if (lastV==='Cordones') return 'Cordones_B';
        if (lastV==='Divisiones') return 'Divisiones_L';
        return plexoTipo==='Braquial'?'Ubicacion_B':'Ubicacion_L';
      };
      const opts = [
        { n:'Axonal completa',   t:' de tipo axonal completa',   l:'Axonal completa',   next:'Axonal_completa' },
        { n:'Axonal incompleta', t:' de tipo axonal incompleta', l:'Axonal incompleta', next:'Axonal_incompleta' },
        { n:'Desmielinizante',   t:' de tipo desmielinizante',   l:'Desmielinizante',   next:'Desmielinizante' },
        { n:'Mixta',             t:'',                           l:'',                  next:'Mixta' },
      ];
      return (
        <div>
          <NavRow onBack={() => goBack1(backStep())} onReset={resetAll} />
          <StepTitle>{dT('Tipo')}</StepTitle>
          {opts.map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => { pushConclusion('Tipo', op.t, op.l); addOverlays([]); setStep(op.next); }} />
          ))}
        </div>
      );
    }

    // ── Axonal completa / incompleta (denervación)
    if (step === 'Axonal_completa' || step === 'Axonal_incompleta') {
      const titulo = step==='Axonal_completa' ? 'Axonal completa' : 'Axonal incompleta';
      const opts = [
        { n:'Difusa (++++)',    t:' con denervación difusa (++++),',    l:'con denervación difusa (++++)'   },
        { n:'Abundante (+++)', t:' con denervación abundante (+++),',  l:'con denervación abundante (+++)'  },
        { n:'Progresiva (++)', t:' con denervación progresiva (++),',  l:'con denervación progresiva (++)'  },
        { n:'Discreta (+/+)',  t:' con denervación discreta (+/+),',   l:'con denervación discreta (+/+)'   },
        { n:'Ausente',         t:' sin denervación',                   l:'sin denervación,'                 },
      ];
      return (
        <div>
          <NavRow onBack={() => goBack1('Tipos')} onReset={resetAll} />
          <StepTitle>{dT(titulo)}</StepTitle>
          {opts.map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => { pushConclusion('Axonal', op.t, op.l); addOverlays([]); setStep('Intensidad_axonal'); }} />
          ))}
        </div>
      );
    }

    // ── Intensidad axonal
    if (step === 'Intensidad_axonal') {
      const tipoAnt = conclusions.find(c=>c.value==='Tipo')?.title?.includes('incompleta') ? 'Axonal_incompleta' : 'Axonal_completa';
      return (
        <div>
          <NavRow onBack={() => goBack1(tipoAnt)} onReset={resetAll} />
          <StepTitle>{dT('Intensidad')}</StepTitle>
          {['Leve','Moderada','Severa'].map(n => (
            <CBtn key={n} label={dN(n)} onClick={() => { pushConclusion('Intensidad', ` intensidad ${n.toLowerCase()}.`, n); addOverlays([]); setStep('Reinervacion'); }} />
          ))}
        </div>
      );
    }

    // ── Reinervación
    if (step === 'Reinervacion') return (
      <div>
        <NavRow onBack={() => goBack1('Intensidad_axonal')} onReset={resetAll} />
        <StepTitle>{dT('Reinervación')}</StepTitle>
        {['Activa','Inactiva'].map(n => (
          <CBtn key={n} label={dN(n)} onClick={() => { pushConclusion('Reinervación', `\n\nReinervación ${n.toLowerCase()}; `, n); addOverlays([]); setStep('Pronostico'); }} />
        ))}
      </div>
    );

    // ── Desmielinizante
    if (step === 'Desmielinizante') return (
      <div>
        <NavRow onBack={() => goBack1('Tipos')} onReset={resetAll} />
        <StepTitle>{dT('Desmielinizante')}</StepTitle>
        {[
          { n:'Retardo en la conducción',          t:' por retardo en la conducción.',          l:' por retardo en la conducción'          },
          { n:'Bloqueo parcial en la conducción',  t:' por bloqueo parcial en la conducción.',  l:'por bloqueo parcial en la conducción'   },
          { n:'Bloqueo completo en la conducción', t:' por bloqueo completo en la conducción.', l:'por bloqueo completo en la conducción'  },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => { pushConclusion('Desmielinizante', op.t, op.l); addOverlays([]); setStep('Pronostico'); }} />
        ))}
      </div>
    );

    // ── Mixta
    if (step === 'Mixta') return (
      <div>
        <NavRow onBack={() => goBack1('Tipos')} onReset={resetAll} />
        <StepTitle>{dT('Mixta')}</StepTitle>
        {[
          { n:'Desmielinizante-Axonal', t:' de tipo mixta primariamente desmielinizante con perdida axonal secundaria,', l:'Desmielinizante con pérdida axonal secundaria' },
          { n:'Axonal-Desmielinizante', t:' de tipo mixta primariamente axonal con desmielinizacón secundaria,',         l:'Axonal con desmielinización secundaria'        },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => { pushConclusion('Mixta', op.t, op.l); addOverlays([]); setStep('Intensidad_desm'); }} />
        ))}
      </div>
    );

    // ── Intensidad desmielinizante/mixta
    if (step === 'Intensidad_desm') {
      const backD = conclusions.find(c=>c.value==='Mixta') ? 'Mixta' : 'Desmielinizante';
      return (
        <div>
          <NavRow onBack={() => goBack1(backD)} onReset={resetAll} />
          <StepTitle>{dT('Intensidad')}</StepTitle>
          {['Leve','Moderada','Severa'].map(n => (
            <CBtn key={n} label={dN(n)} onClick={() => { pushConclusion('Intensidad', ` intensidad ${n.toLowerCase()}.`, n); addOverlays([]); setStep('Pronostico'); }} />
          ))}
        </div>
      );
    }

    // ── Pronóstico
    if (step === 'Pronostico') {
      const lastV = conclusions[conclusions.length-1]?.value;
      const backPron = lastV==='Reinervación'?'Reinervacion': lastV==='Desmielinizante'?'Desmielinizante':'Intensidad_desm';
      return (
        <div>
          <NavRow onBack={() => goBack1(backPron)} onReset={resetAll} />
          <StepTitle>{dT('Pronóstico')}</StepTitle>
          {[
            { n:'Recuperación completa',  t:' pronóstico de recuperación completa.',          l:'Recuperación completa'   },
            { n:'Recuperación parcial',   t:' pronóstico de recuperación parcial.',           l:'Recuperación parcial'    },
            { n:'Pobre no funcional',     t:' pronóstico de recuperación pobre no funcional.',l:'Pobre no funcional'      },
            { n:'Recuperación nulo',      t:' pronóstico de recuperación nulo.',              l:'Recuperación nulo'       },
          ].map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => { pushConclusion('Pronóstico', op.t, op.l); addOverlays([]); setStep('Final'); }} />
          ))}
        </div>
      );
    }

    // ── Final — muestra botones de figura + PDF
    if (step === 'Final') return (
      <div>
        <NavRow onBack={() => goBack1('Pronostico')} onReset={resetAll} onPdf={() => setPdfOpen(true)} />

        <ExportBar
          nombrePaciente={nombrePaciente}
          textoReporte={textoFinal}
          activeOv={activeOv}
          figuras={figuras}
          laminaSize={(() => {
            const el = laminaRef.current;
            const w = el?.clientWidth  || 690;
            const h = el?.clientHeight || 620;
            return { w, h };
          })()}
          listaVisual={listaVisual}
          imgLista={imgLista}
          comentarioLista={comentarioLista}
          onBack={() => goBack1('Pronostico')}
          onReset={resetAll}
          isOpen={pdfOpen}
          onClose={() => setPdfOpen(false)}
        />

        {activeTab === 'reporte' && (
          <>
            <StepTitle>{t(ui.agregaFigurasImagen, lang)}</StepTitle>
            <div style={{ display:'flex', gap:10, marginBottom:16 }}>
              <label style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:0, padding:'14px 8px', borderRadius:10, cursor:'pointer', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ width:52, height:52, borderRadius:'50%', border:'2px solid #f97316', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={22} height={22} fill="none" viewBox="0 0 24 24" stroke="#f97316" strokeWidth={1.6}><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><circle cx="12" cy="13" r="3"/></svg>
                </div>
                <input type="file" accept="image/*" multiple style={{ display:'none' }} onChange={e => { Array.from(e.target.files||[]).forEach(f=>agregarFigura('circle',URL.createObjectURL(f))); e.target.value=''; }} />
              </label>
              <label style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:0, padding:'14px 8px', borderRadius:10, cursor:'pointer', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ width:52, height:52, borderRadius:6, border:'2px solid #f97316', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={22} height={22} fill="none" viewBox="0 0 24 24" stroke="#f97316" strokeWidth={1.6}><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><circle cx="12" cy="13" r="3"/></svg>
                </div>
                <input type="file" accept="image/*" multiple style={{ display:'none' }} onChange={e => { Array.from(e.target.files||[]).forEach(f=>agregarFigura('square',URL.createObjectURL(f))); e.target.value=''; }} />
              </label>
            </div>
            {figuras.length > 0 && <p style={{ color:'rgba(255,255,255,0.35)', fontSize:11, margin:'4px 0 8px', fontStyle:'italic' }}>{figuras.length} {t(figuras.length > 1 ? ui.figurasEnLamina : ui.figuraEnLamina, lang)}</p>}

            {/* ── Panel de símbolos ── */}
            <button
              onClick={() => setShowSimbolos(v => !v)}
              style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'9px 12px', marginBottom: showSimbolos ? 0 : 4, borderRadius: showSimbolos ? '8px 8px 0 0' : 8, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', cursor:'pointer', color:'rgba(255,255,255,0.75)', fontSize:12, fontWeight:600 }}>
              <span>{t(ui.agregarSimbolo, lang)}</span>
              <span style={{ fontSize:10, opacity:0.6, transform: showSimbolos ? 'rotate(180deg)' : 'none', transition:'transform 0.2s', display:'inline-block' }}>▼</span>
            </button>

            {showSimbolos && (
              <div className="simbolos-scroll" style={{ border:'1px solid rgba(255,255,255,0.1)', borderTop:'none', borderRadius:'0 0 8px 8px', background:'rgba(255,255,255,0.03)', padding:'10px 10px 12px', marginBottom:4, maxHeight:420, overflowY:'auto', scrollbarWidth:'thin', scrollbarColor:'rgba(255,255,255,0.12) transparent' }}>
                {SIMBOLOS.map(grupo => (
                  <div key={grupo.grupo} style={{ marginBottom:10 }}>
                    <p style={{ color:'rgba(255,255,255,0.35)', fontSize:10, fontWeight:700, letterSpacing:1, textTransform:'uppercase', margin:'0 0 6px 0' }}>{grupo.grupo}</p>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:5 }}>
                      {grupo.items.map(sim => (
                        <button
                          key={sim.src}
                          title={sim.label}
                          onClick={() => agregarFigura('symbol', sim.src)}
                          style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:6, padding:'5px 4px', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:3, transition:'background 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.background='rgba(249,115,22,0.2)'; e.currentTarget.style.borderColor='rgba(249,115,22,0.5)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={sim.src} alt={sim.label} draggable={false} style={{ width:32, height:32, objectFit:'contain' }} />
                          <span style={{ color:'rgba(255,255,255,0.4)', fontSize:8, textAlign:'center', lineHeight:1.2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:'100%' }}>{sim.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'lista' && (
          <>
            <StepTitle>{t(ui.tabla, lang)}</StepTitle>
            <button onClick={() => setShowGaleria(true)} style={{ width:'100%', display:'flex', flexDirection:'column', alignItems:'center', gap:8, padding:'18px 12px', borderRadius:10, cursor:'pointer', marginBottom:12, background:'rgba(255,255,255,0.05)', border:'1px dashed rgba(255,255,255,0.15)' }}>
              {imgLista
                ? <img src={imgLista.src} alt="tabla" style={{ width:'100%', maxHeight:100, objectFit:'contain', borderRadius:6 }} />
                : <>
                    <svg xmlns="http://www.w3.org/2000/svg" width={36} height={36} fill="none" viewBox="0 0 24 24" stroke="rgba(255,255,255,0.3)" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M3 12h18M3 17h18M7 3v18"/></svg>
                    <span style={{ color:'rgba(255,255,255,0.35)', fontSize:12 }}>{t(ui.imagenListaVacia, lang)}</span>
                  </>
              }
            </button>
            {imgLista && <button onClick={() => setImgLista(null)} style={{ width:'100%', padding:'5px 0', borderRadius:8, marginBottom:10, background:'transparent', border:'1px solid rgba(239,68,68,0.4)', color:'#ef4444', fontSize:12, cursor:'pointer' }}>{t(ui.quitarImagen, lang)}</button>}
            <button onClick={() => { setComentarioTemp(comentarioLista); setShowComentarioModal(true); }} style={{ width:'100%', padding:'10px 0', borderRadius:10, background:'#f97316', border:'none', cursor:'pointer', color:'#fff', fontWeight:700, fontSize:14 }}>
              {t(comentarioLista ? ui.btnEditarComentario : ui.btnAgregarComentario, lang)}
            </button>
            {comentarioLista && <p style={{ color:'rgba(255,255,255,0.4)', fontSize:11, fontStyle:'italic', marginTop:8, wordBreak:'break-word', whiteSpace:'pre-wrap', textAlign:'justify' }}>{comentarioLista}</p>}
          </>
        )}
      </div>
    );

    return null;
  };

  /* ── RENDER ── */
  return (
    <>
      <div style={{ position:'relative', zIndex:1, background:'#0a0a0a', display:'flex', flexDirection:'column', alignItems:'center', minHeight:'100vh' }}>

        {/* ── Top bar ── */}
        <div style={{ flexShrink:0, width:'100%', height:52, background:'#111', borderBottom:'1px solid rgba(255,255,255,0.08)', display:'grid', gridTemplateColumns:'1fr auto 1fr', alignItems:'center', padding:'0 20px', boxSizing:'border-box' }}>
          <div>
            <button onClick={() => router.push('/Reporte')}
              style={{ display:'flex', alignItems:'center', justifyContent:'center', width:38, height:38, borderRadius:'50%', background:'#1C1C1C', border:'2px solid #c44900', cursor:'pointer', padding:8, transition:'background 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.background='#c44900'; }}
              onMouseLeave={e => { e.currentTarget.style.background='#1C1C1C'; }}>
              <img src="/assets/IconSVG/I_Crop.svg" alt="Regresar" style={{ width:18, height:18, filter:'invert(1)' }} />
            </button>
          </div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center' }}>
            <input type="text" value={nombrePaciente} onChange={e=>setNombrePaciente(e.target.value)} placeholder={t(ui.nombrePacientePlaceholder, lang)}
              style={{ width:580, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:7, padding:'6px 14px', color:'#fff', fontSize:13, outline:'none', boxSizing:'border-box', textAlign:'center' }} />
          </div>
          <div style={{ display:'flex', justifyContent:'flex-end', alignItems:'center' }}>
            <TranslateButton />
          </div>
        </div>

        {/* ── Centered area ── */}
        <div style={{ flex:'0 0 auto', width:'100%', maxWidth:850, display:'flex', flexDirection:'column', padding:'12px 8px 0', boxSizing:'border-box' }}>

          {/* Menu + Lamina row */}
          <div style={{ flex:'0 0 auto', display:'flex', alignItems:'stretch', minHeight:520 }}>

            {/* LEFT MENU */}
            <div style={{ width:300, flexShrink:0, display:'flex', flexDirection:'column', background:'#111', borderRadius:'10px 0 0 10px', border:'1px solid rgba(255,255,255,0.08)', borderRight:'none', overflowY:'auto' }}>
              <div style={{ flex:1, padding:'12px 14px 14px', overflowY:'auto' }}>
                {renderStep()}
              </div>
            </div>

            {/* LAMINA */}
            <div ref={laminaRef} style={{ flex:1, position:'relative', background:'#fff', borderRadius:'0 10px 10px 0', boxShadow:'0 8px 48px rgba(0,0,0,0.6)', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center' }}>
              {nombrePaciente && (
                <div style={{ position:'absolute', top:10, left:12, zIndex:10, background:'rgba(0,0,0,0.45)', color:'#fff', fontSize:11, fontWeight:500, padding:'3px 9px', borderRadius:6 }}>
                  {nombrePaciente}
                </div>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/PlexopatiaImg/BP_Plexopatia.png" alt="Plexopatía" draggable={false}
                style={{ display:'block', width:'100%', height:'auto', objectFit:'contain' }} />
              {activeOv.map(k => {
                const src = OVERLAYS_PLEXO[k];
                if (!src) return null;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={k} src={src} alt="" draggable={false}
                    style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'contain', pointerEvents:'none' }} />
                );
              })}
              {figuras.map(f => {
                const isSymbol = f.tipo === 'symbol';
                const fw = f.dw ?? (isSymbol ? 48 : 80);
                const fh = f.dh ?? (isSymbol ? 48 : 80);
                return (
                  <div key={f.id}
                    onMouseDown={e=>onFiguraMouseDown(e,f)}
                    style={{ position:'absolute', left:f.x, top:f.y, zIndex:20, width:fw, height:fh, cursor:'grab', userSelect:'none' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.src} alt="" draggable={false} style={{ width:'100%', height:'100%', objectFit:isSymbol?'contain':'cover', borderRadius:f.tipo==='circle'?'50%':0, border:isSymbol?'none':'1.5px solid gray', display:'block', pointerEvents:'none', transform:`rotate(${f.rotation ?? 0}deg)` }} />
                    {/* botón editar — esquina superior derecha */}
                    <button
                      onMouseDown={e=>e.stopPropagation()}
                      onClick={e=>{ e.stopPropagation(); setCtxMenu({ id:f.id, x:e.clientX, y:e.clientY, isSymbol, src:f.src }); }}
                      style={{ position:'absolute', top:-8, right:-8, width:18, height:18, borderRadius:'50%', background:'#1e1e1e', border:'1px solid rgba(255,255,255,0.18)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', zIndex:22, padding:0 }}>
                      <svg xmlns="http://www.w3.org/2000/svg" width={9} height={9} fill="none" viewBox="0 0 24 24" stroke="#aaa" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.364-6.364a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.414.586H8v-2.414a2 2 0 01.586-1.414z"/></svg>
                    </button>
                  </div>
                );
              })}
            </div>

          </div>{/* end row */}

          {/* FOOTER */}
          <div style={{ background:'#111', borderRadius:'0 0 10px 10px', border:'1px solid rgba(255,255,255,0.08)', borderTop:'none', padding:'10px 16px 14px', marginBottom:16 }}>
            <div style={{ display:'flex', gap:4, marginBottom:8 }}>
              {[['reporte', t(ui.tabReporte, lang)], ['lista', t(ui.tabLista, lang)]].map(([id,label]) => (
                <button key={id} onClick={() => setActiveTab(id)} style={{ padding:'4px 16px', borderRadius:7, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', transition:'all 0.15s', background: activeTab===id?'#f97316':'rgba(255,255,255,0.07)', color: activeTab===id?'#fff':'rgba(255,255,255,0.4)' }}>
                  {label}
                </button>
              ))}
            </div>

            {activeTab === 'reporte' && (
              textoFinal
                ? <>
                    <textarea value={textoFinal} onChange={e=>{ setTextoEditado(e.target.value); setEditadoManual(true); }} rows={4}
                      style={{ width:'100%', boxSizing:'border-box', resize:'vertical', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, padding:'7px 10px', color:'rgba(255,255,255,0.85)', fontSize:13, lineHeight:1.55, outline:'none', fontFamily:'inherit', marginTop:4 }} />
                    {/* Texto editado a mano: queda "congelado" y el cambio de idioma no lo traduce (igual que la app) */}
                    {editadoManual && (
                      <p style={{ color:'rgba(249,115,22,0.75)', fontSize:11, fontStyle:'italic', margin:'4px 0 0' }}>{t(ui.avisoTextoManual, lang)}</p>
                    )}
                  </>
                : <p style={{ color:'rgba(255,255,255,0.2)', fontSize:13, fontStyle:'italic', margin:'4px 0 0' }}>{t(ui.sinConclusiones, lang)}</p>
            )}

            {activeTab === 'lista' && (
              <div style={{ marginTop:4 }}>
                {listaVisual.length === 0
                  ? <p style={{ color:'rgba(255,255,255,0.25)', fontSize:12, fontStyle:'italic', margin:0 }}>{t(ui.sinConclusiones, lang)}</p>
                  : <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
                      {listaVisual.map(({k,v}) => (
                        <p key={k} style={{ color:'rgba(255,255,255,0.75)', fontSize:12, margin:0 }}>
                          <span style={{ color:'#f97316', fontWeight:600 }}>{k}:</span> {v}
                        </p>
                      ))}
                    </div>
                }
                {comentarioLista && <p style={{ color:'rgba(255,255,255,0.4)', fontSize:11, fontStyle:'italic', marginTop:6, wordBreak:'break-word', whiteSpace:'pre-wrap', textAlign:'justify' }}>💬 {comentarioLista}</p>}
              </div>
            )}

            {(session?.user?.name || session?.user?.email) && (
              <div style={{ marginTop:8, paddingTop:7, borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', gap:16, flexWrap:'wrap' }}>
                {session.user.name && <span style={{ color:'rgba(255,255,255,0.3)', fontSize:11 }}>👤 {session.user.name} {session.user.lastname||''}</span>}
                {session.user.email && <span style={{ color:'rgba(255,255,255,0.3)', fontSize:11 }}>✉ {session.user.email}</span>}
                {session.user.cedula && <span style={{ color:'rgba(255,255,255,0.3)', fontSize:11 }}>№ {session.user.cedula}</span>}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Crop modal */}
      {cropState && (
        <CropModal src={cropState.src}
          onConfirm={url => {
            const img = new window.Image();
            img.onload = () => {
              setFiguras(p => p.map(f => f.id === cropState.id ? { ...f, src: url, nw: img.naturalWidth, nh: img.naturalHeight } : f));
            };
            img.onerror = () => {
              setFiguras(p => p.map(f => f.id === cropState.id ? { ...f, src: url } : f));
            };
            img.src = url;
            setCropState(null);
          }}
          onClose={() => setCropState(null)} />
      )}

      {/* Galería tablas */}
      {showGaleria && (
        <GaleriaTablas
          onSelect={url => { setImgLista({ src:url, file:null }); setShowGaleria(false); }}
          onClose={() => setShowGaleria(false)} />
      )}

      {/* Context menu para símbolos (click derecho) */}
      {ctxMenu && (
        <>
          <div onClick={()=>setCtxMenu(null)}
            style={{ position:'fixed', inset:0, zIndex:9998 }} />
          <div onMouseDown={e=>e.stopPropagation()}
            style={{ position:'fixed', left:ctxMenu.x, top:ctxMenu.y, zIndex:9999,
              background:'#1e1e1e', border:'1px solid rgba(255,255,255,0.12)',
              borderRadius:10, padding:'6px 0', minWidth:170,
              boxShadow:'0 8px 32px rgba(0,0,0,0.55)', userSelect:'none' }}>
            {/* header */}
            <div style={{ padding:'4px 14px 8px', borderBottom:'1px solid rgba(255,255,255,0.08)', marginBottom:4 }}>
              <span style={{ color:'rgba(255,255,255,0.35)', fontSize:11 }}>{t(ui.simbolo, lang)}</span>
            </div>
            {/* tamaño */}
            <div style={{ padding:'2px 8px', display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ color:'rgba(255,255,255,0.5)', fontSize:12, flex:1, paddingLeft:6 }}>{t(ui.tamano, lang)}</span>
              <button onClick={()=>redimensionarFigura(ctxMenu.id,-SIZE_STEP)}
                style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>−</button>
              <button onClick={()=>redimensionarFigura(ctxMenu.id,+SIZE_STEP)}
                style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>+</button>
            </div>
            {/* rotación — solo símbolos */}
            {ctxMenu.isSymbol && (
              <div style={{ padding:'2px 8px', display:'flex', alignItems:'center', gap:6 }}>
                <span style={{ color:'rgba(255,255,255,0.5)', fontSize:12, flex:1, paddingLeft:6 }}>{t(ui.rotar, lang)}</span>
                <button onClick={()=>rotarFigura(ctxMenu.id,-ROTATE_STEP)}
                  style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                </button>
                <button onClick={()=>rotarFigura(ctxMenu.id,+ROTATE_STEP)}
                  style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
                </button>
              </div>
            )}
            {/* editar foto — solo no-símbolo */}
            {!ctxMenu.isSymbol && (
              <button onClick={()=>{ setCropState({id:ctxMenu.id, src:ctxMenu.src}); setCtxMenu(null); }}
                style={{ width:'100%', padding:'8px 14px', background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.75)', fontSize:13, textAlign:'left', display:'flex', alignItems:'center', gap:10 }}>
                <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.364-6.364a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.414.586H8v-2.414a2 2 0 01.586-1.414z"/></svg>
                {t(ui.editarFoto, lang)}
              </button>
            )}
            {/* divisor + eliminar */}
            <div style={{ borderTop:'1px solid rgba(255,255,255,0.08)', margin:'6px 0 2px' }} />
            <button onClick={()=>{ eliminarFigura(ctxMenu.id); setCtxMenu(null); }}
              style={{ width:'100%', padding:'8px 14px', background:'none', border:'none', cursor:'pointer', color:'#f87171', fontSize:13, textAlign:'left', display:'flex', alignItems:'center', gap:10 }}>
              <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              {t(ui.eliminar, lang)}
            </button>
          </div>
        </>
      )}

      {/* Comentario modal */}
      {showComentarioModal && (
        <div style={{ position:'fixed', inset:0, zIndex:10000, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div style={{ background:'#1a1a1a', border:'1px solid rgba(255,255,255,0.1)', borderRadius:16, padding:24, width:'100%', maxWidth:480 }}>
            <h3 style={{ color:'#fff', fontSize:16, fontWeight:700, margin:'0 0 4px' }}>{t(ui.comentario, lang)}</h3>
            <p style={{ color:'rgba(255,255,255,0.4)', fontSize:12, margin:'0 0 14px' }}>{t(ui.comentarioAyuda, lang)}</p>
            <textarea value={comentarioTemp} onChange={e=>setComentarioTemp(e.target.value)} rows={5} placeholder={t(ui.comentarioPlaceholder, lang)}
              style={{ width:'100%', boxSizing:'border-box', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.12)', borderRadius:10, padding:'10px 12px', color:'#fff', fontSize:13, resize:'vertical', outline:'none', fontFamily:'inherit' }} />
            <div style={{ display:'flex', gap:10, marginTop:14 }}>
              <button onClick={() => { setComentarioLista(comentarioTemp); setShowComentarioModal(false); }}
                style={{ flex:1, padding:'9px 0', borderRadius:10, border:'none', background:'#f97316', color:'#fff', fontWeight:600, fontSize:14, cursor:'pointer' }}>{t(ui.guardar, lang)}</button>
              <button onClick={() => setShowComentarioModal(false)}
                style={{ flex:1, padding:'9px 0', borderRadius:10, border:'1px solid rgba(255,255,255,0.12)', background:'transparent', color:'rgba(255,255,255,0.5)', fontSize:14, cursor:'pointer' }}>{t(ui.cancelar, lang)}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
