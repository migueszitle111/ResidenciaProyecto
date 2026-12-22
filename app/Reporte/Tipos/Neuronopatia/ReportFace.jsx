'use client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useRef, useState } from 'react';
import ExportBar from './MenuBotones';
import TranslateButton from '../../../components/ReportTemplate/TranslateButton';
import { useLanguage } from '@/src/context/LanguageContext';
import { t, tr, trSection, joinConY } from '@/lib/i18n/translate';
import { ui } from '@/lib/i18n/ui';
import { getReportStrings } from '@/lib/i18n/reportStrings';
import './Style.css';
import { usePacienteDeReportePrevio } from '@/lib/reportePendiente';

/* ─── i18n ───────────────────────────────────────────────────────────────────
 * El español sigue siendo la identidad interna: `op.n`, `value`, llaves de
 * overlays (OVERLAYS_NEURO / SIMETRIA_OV) y nombres de paso NO se traducen.
 * Solo se traduce lo que se muestra (botones, títulos, texto del reporte,
 * Lista). Ver PLAN_TRADUCCION_REPORTES_WEB.md.
 */
const STR = getReportStrings('neuronopatia');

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
  const imgRef = useRef(null); const canvasRef = useRef(null); const overlayRef = useRef(null);
  const [sel, setSel] = useState(null); const [drawing, setDrawing] = useState(false); const startRef = useRef({ x:0, y:0 });
  const getRelPos = (e, el) => { const r = el.getBoundingClientRect(); return { x:e.clientX-r.left, y:e.clientY-r.top }; };
  const onMouseDown = (e) => { const pos=getRelPos(e,overlayRef.current); startRef.current=pos; setSel({x:pos.x,y:pos.y,w:0,h:0}); setDrawing(true); };
  const onMouseMove = (e) => { if(!drawing)return; const pos=getRelPos(e,overlayRef.current); setSel({x:Math.min(startRef.current.x,pos.x),y:Math.min(startRef.current.y,pos.y),w:Math.abs(pos.x-startRef.current.x),h:Math.abs(pos.y-startRef.current.y)}); };
  const onMouseUp = () => setDrawing(false);
  const applyCrop = () => {
    if (!sel||sel.w<5||sel.h<5){onClose();return;}
    const img=imgRef.current; const overlay=overlayRef.current;
    const sx=img.naturalWidth/overlay.clientWidth; const sy=img.naturalHeight/overlay.clientHeight;
    const canvas=canvasRef.current; canvas.width=sel.w*sx; canvas.height=sel.h*sy;
    canvas.getContext('2d').drawImage(img,sel.x*sx,sel.y*sy,sel.w*sx,sel.h*sy,0,0,canvas.width,canvas.height);
    onConfirm(canvas.toDataURL('image/png'));
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:10200, background:'rgba(0,0,0,0.9)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:16 }}>
      <p style={{ color:'#fff', fontSize:13, marginBottom:10 }}>{t(ui.recorteInstrucciones, lang)}</p>
      <div ref={overlayRef} onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}
        style={{ position:'relative', cursor:'crosshair', maxWidth:'90vw', maxHeight:'70vh', userSelect:'none' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={imgRef} src={src} alt="crop" draggable={false} style={{ display:'block', maxWidth:'90vw', maxHeight:'70vh', objectFit:'contain' }} />
        {sel&&sel.w>2&&sel.h>2&&<div style={{ position:'absolute', left:sel.x, top:sel.y, width:sel.w, height:sel.h, border:'2px dashed #f97316', background:'rgba(249,115,22,0.15)', pointerEvents:'none' }} />}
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
    t = t.replace(/([.!?])\s+([a-záéíóúüñ])/g, (_, p, c) => `${p} ${c.toUpperCase()}`);
    if (!/[.!?]$/.test(t)) t += '.';
    return t;
  }).filter(Boolean).join('\n\n');
}

/* ─── Overlay keys ───────────────────────────────────────────────────────── */
const OVERLAYS_NEURO = {
  'Bulbar':                                '/NeuronopatiaImg/Bulbar.png',
  'Cervical':                              '/NeuronopatiaImg/Cervical.png',
  'Torácica':                              '/NeuronopatiaImg/Toracico.png',
  'Lumbar':                                '/NeuronopatiaImg/Lumbar.png',
  'Sensitiva-Ganglio de la Raíz Dorsal':   '/NeuronopatiaImg/Sensitiva.png',
  'AsBulbar':                              '/NeuronopatiaImg/Asimetrica_bulbar.png',
  'AsCervical':                            '/NeuronopatiaImg/Asimetrica_cervical.png',
  'AsTorácica':                            '/NeuronopatiaImg/Asimetrica_toracico.png',
  'AsLumbar':                              '/NeuronopatiaImg/Asimetrica_lumbar.png',
  'AsSensitiva-Ganglio de la Raíz Dorsal': '/NeuronopatiaImg/Asimetrica_sensitiva.png',
};

// Simetría → overlay key map (used in Distribuciones multi-select)
const SIMETRIA_OV = {
  Simétrica:  { Bulbar:'Bulbar', Cervical:'Cervical', 'Torácica':'Torácica', Lumbar:'Lumbar' },
  Asimétrica: { Bulbar:'AsBulbar', Cervical:'AsCervical', 'Torácica':'AsTorácica', Lumbar:'AsLumbar' },
};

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
    border: '1.5px solid #ff4500', background: '#000',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', flexShrink: 0, transition: 'background 0.15s', padding: 0, position: 'relative',
  };
  const tooltipStyle = {
    position: 'absolute', top: 'calc(100% + 6px)', left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(30,30,30,0.95)', color: '#fff', fontSize: 11, whiteSpace: 'nowrap',
    padding: '3px 8px', borderRadius: 4, pointerEvents: 'none', opacity: 0, transition: 'opacity 0.15s',
    zIndex: 99999, border: '1px solid rgba(255,69,0,0.4)',
  };
  const showTip = e => { const t = e.currentTarget.querySelector('.nav-tip'); if (t) t.style.opacity = '1'; };
  const hideTip = e => { const t = e.currentTarget.querySelector('.nav-tip'); if (t) t.style.opacity = '0'; };
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
      <button onClick={onBack} style={circleBase}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,69,0,0.15)'; showTip(e); }}
        onMouseLeave={e => { e.currentTarget.style.background = '#000'; hideTip(e); }}>
        <img src="/I_Out_white.svg" alt={t(ui.regresar, lang)} style={{ width: '75%', height: '75%', objectFit: 'contain' }} />
        <span className="nav-tip" style={tooltipStyle}>{t(ui.regresar, lang)}</span>
      </button>
      <button onClick={onReset} style={circleBase}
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

/* ─── MAIN COMPONENT ────────────────────────────────────────────────────── */
const SIMBOLOS = [
  { grupo: 'Círculos Rojos', items: [
    { label: 'Rojo 1', src: '/assets/Simbolos/S_Circulo Rojo XS (4px).png' },
    { label: 'Rojo 2', src: '/assets/Simbolos/S_Circulo Rojo S.png' },
    { label: 'Rojo 3', src: '/assets/Simbolos/S_Circulo Rojo Intermedio (5.1px).png' },
    { label: 'Rojo 4', src: '/assets/Simbolos/S_Circulo Rojo XL.png' },
  ]},
  { grupo: 'Cruces', items: [
    { label: 'Cruz 1', src: '/assets/Simbolos/S_Cruz 1.png' },
    { label: 'Cruz 2', src: '/assets/Simbolos/S_Cruz 2.png' },
    { label: 'Cruz 3', src: '/assets/Simbolos/S_Cruz 3.png' },
    { label: 'Cruz 4', src: '/assets/Simbolos/S_Cruz 4.png' },
  ]},
  { grupo: 'Cruces Rojas', items: [
    { label: 'Cruz R01', src: '/assets/Simbolos/S_Cruz_Rojo01.png' },
    { label: 'Cruz R02', src: '/assets/Simbolos/S_Cruz_Rojo02.png' },
    { label: 'Cruz R03', src: '/assets/Simbolos/S_Cruz_Rojo03.png' },
    { label: 'Cruz R04', src: '/assets/Simbolos/S_Cruz_Rojo04.png' },
  ]},
  { grupo: 'Otros', items: [
    { label: 'ZigZag',    src: '/assets/Simbolos/S_ZigZag.png' },
    { label: 'ZigZag 2',  src: '/assets/Simbolos/S_ZigZag2.png' },
    { label: 'Inching 1', src: '/assets/Simbolos/S_Inching 1.png' },
    { label: 'Inching 2', src: '/assets/Simbolos/S_Inching 2.png' },
    { label: 'Inching 3', src: '/assets/Simbolos/S_Inching 3.png' },
  ]},
];

export default function ReportFace() {
  const { data: session } = useSession();
  const router = useRouter();
  const { lang } = useLanguage();

  // Solo DISPLAY: el valor en español sigue siendo la identidad interna.
  const dT = (titulo) => trSection(STR, 'titulos', titulo, lang); // títulos de paso
  const dN = (nombre) => trSection(STR, 'nombres', nombre, lang); // texto de botones / Lista

  /* ── State ── */
  const [step, setStep]               = useState('Fibras');
  const [conclusions, setConclusions] = useState([]);
  const [multiSel, setMultiSel]       = useState([]);
  const [lastDistribSel, setLastDistribSel] = useState([]);
  const [activeOv, setActiveOv]       = useState([]);
  const [ovHist, setOvHist]           = useState([]);
  const [fibrasTipo, setFibrasTipo]   = useState('');   // 'Motora' | 'Sensitiva'
  const [simetria, setSimetria]       = useState('');   // 'Simétrica' | 'Asimétrica'
  const [activeTab, setActiveTab]     = useState('reporte');
  const [nombrePaciente, setNombrePaciente] = useState('');
  // Si se viene del ENMG, el nombre del paciente se rellena con el del ENMG generado
  usePacienteDeReportePrevio('enmg', setNombrePaciente);
  const [figuras, setFiguras]         = useState([]);
  const [imgLista, setImgLista]       = useState(null);
  const [comentarioLista, setComentarioLista] = useState('');
  const [showGaleria, setShowGaleria] = useState(false);
  const [showComentarioModal, setShowComentarioModal] = useState(false);
  const [comentarioTemp, setComentarioTemp] = useState('');
  const [pdfOpen, setPdfOpen]         = useState(false);
  const [cropState, setCropState]     = useState(null);
  const [ctxMenu, setCtxMenu] = useState(null);
  const [textoEditado, setTextoEditado] = useState('');
  const [editadoManual, setEditadoManual] = useState(false);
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
  // `nombres` (opcional): selección múltiple en español; se une con "y"/"and"
  // al mostrar, para que también se traduzca (p. ej. Distribución motora).
  const pushConclusion = useCallback((value, title, lista, nombres) =>
    setConclusions(prev => [...prev, { value, title, lista: lista ?? title, ...(nombres ? { nombres } : {}) }]), []);

  const popConclusion = useCallback((n = 1) =>
    setConclusions(prev => prev.slice(0, -n)), []);

  const goBack1 = useCallback((toStep) => {
    popConclusion(1);
    removeLastOverlayGroup();
    setStep(toStep);
  }, [popConclusion, removeLastOverlayGroup]);

  /* ── Reset ── */
  const [showSimbolos, setShowSimbolos] = useState(false);

  const resetAll = useCallback(() => {
    setStep('Fibras'); setConclusions([]); setMultiSel([]); setLastDistribSel([]);
    setActiveOv([]); setOvHist([]); setFibrasTipo(''); setSimetria('');
    setActiveTab('reporte'); setFiguras([]);
    setImgLista(null); setComentarioLista('');
    setTextoEditado(''); setEditadoManual(false);
    setShowSimbolos(false);
  }, []);

  /* ── Texto reporte ── (reactivo al idioma; es también lo que va al PDF) */
  const textoReporte = useMemo(() =>
    limpiarTextoReporte(conclusions.map(c =>
      c.nombres
        ? ` ${joinConY(c.nombres.map(dN), lang)}`
        : tr(STR, c.title, lang)
    ).join('')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [conclusions, lang]
  );

  const prevTextoRef = useRef('');
  if (!editadoManual && textoReporte !== prevTextoRef.current) {
    prevTextoRef.current = textoReporte;
    if (textoEditado !== textoReporte) setTextoEditado(textoReporte);
  }
  const textoFinal = editadoManual ? textoEditado : textoReporte;

  /* ── Lista visual ── */
  const STEP_LABELS = {
    Fibras:'Fibras', Clasificación:'Clasificación',
    Denervación:'Denervación', Distribución:'Distribución',
    Topografía:'Topografía', Reinervación:'Reinervación',
    'Pronóstico':'Pronóstico de recuperación',
  };
  const listaVisual = useMemo(() => {
    const map = {};
    const order = [];
    for (const c of conclusions) {
      if (!c.value) continue;
      const label = dT(STEP_LABELS[c.value] || c.value);
      const vEs = (c.lista ?? c.title).trim().replace(/^[,;. ]+/, '');
      if (!vEs) continue;
      const v = c.nombres ? joinConY(c.nombres.map(dN), lang) : dN(vEs);
      if (map[label] !== undefined) {
        map[label] += ' ' + v;
      } else {
        map[label] = v;
        order.push(label);
      }
    }
    return order.map(k => ({ k, v: map[k] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conclusions, lang]);

  /* ── Figura drag ── */
  const dragRef = useState(() => ({ active:null, startX:0, startY:0, origX:0, origY:0 }))[0];
  const agregarFigura = useCallback((tipo, src) => {
    const SIZE = 80;
    const rect = laminaRef.current?.getBoundingClientRect();
    const cx = rect ? (rect.width/2 - SIZE/2) : 60;
    const cy = rect ? (rect.height/2 - SIZE/2) : 60;
    setFiguras(p => [...p, { id: Date.now()+Math.random(), src, tipo, x:cx, y:cy }]);
  }, []);
  const eliminarFigura = useCallback((id) => setFiguras(p => p.filter(f => f.id !== id)), []);
  const rotarFigura    = useCallback((id, delta) => setFiguras(p => p.map(f => f.id===id ? {...f, rotation: ((f.rotation ?? 0) + delta + 360) % 360} : f)), []);
  const SIZE_STEP = 8; const SIZE_MIN = 16; const SIZE_MAX = 200;
  const redimensionarFigura = useCallback((id, delta) => setFiguras(p => p.map(f => { if (f.id !== id) return f; const newW = Math.min(SIZE_MAX, Math.max(SIZE_MIN, (f.dw ?? 48) + delta)); const newH = (f.nw && f.nh) ? newW * (f.nh / f.nw) : Math.min(SIZE_MAX, Math.max(SIZE_MIN, (f.dh ?? 48) + delta)); return { ...f, dw: newW, dh: newH }; })), []);
  const ROTATE_STEP = 3;
  const moverFigura = useCallback((id, x, y) => setFiguras(p => p.map(f => f.id===id ? {...f,x,y} : f)), []);
  const onFiguraMouseDown = useCallback((e, figura) => {
    e.preventDefault();
    dragRef.active=figura.id; dragRef.startX=e.clientX; dragRef.startY=e.clientY;
    dragRef.origX=figura.x; dragRef.origY=figura.y;
    const onMove = (ev) => {
      if(!dragRef.active)return;
      const canvas=laminaRef.current;
      const maxX=canvas?canvas.clientWidth-80:9999;
      const maxY=canvas?canvas.clientHeight-80:9999;
      moverFigura(dragRef.active,
        Math.max(0,Math.min(dragRef.origX+(ev.clientX-dragRef.startX),maxX)),
        Math.max(0,Math.min(dragRef.origY+(ev.clientY-dragRef.startY),maxY)),
      );
    };
    const onUp = () => { dragRef.active=null; window.removeEventListener('mousemove',onMove); window.removeEventListener('mouseup',onUp); };
    window.addEventListener('mousemove',onMove); window.addEventListener('mouseup',onUp);
  }, [dragRef, moverFigura, laminaRef]);

  /* ── STEP RENDERERS ── */
  const renderStep = () => {

    // ── Fibras (Motora vs Sensitiva)
    if (step === 'Fibras') return (
      <div>
        <StepTitle>{dT('Fibras')}</StepTitle>
        {[
          { n:'Motora-Asta anterior medular',        t:'Neuronopatía motora (asta anterior medular)',          l:'Motora-Asta anterior medular'         },
          { n:'Sensitiva-Ganglio de la Raíz Dorsal', t:'Neuronopatía sensitiva (ganglio de la raíz dorsal)',   l:'Sensitiva-Ganglio de la Raíz Dorsal'  },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            setFibrasTipo(op.n === 'Motora-Asta anterior medular' ? 'Motora' : 'Sensitiva');
            pushConclusion('Fibras', op.t, op.l);
            if (op.n === 'Sensitiva-Ganglio de la Raíz Dorsal') addOverlays(['AsSensitiva-Ganglio de la Raíz Dorsal']);
            else addOverlays([]);
            setStep('Clasificación');
          }} />
        ))}
      </div>
    );

    // ── Clasificación
    if (step === 'Clasificación') return (
      <div>
        <NavRow onBack={() => { goBack1('Fibras'); setFibrasTipo(''); setSimetria(''); }} onReset={resetAll} />
        <StepTitle>{dT('Clasificación')}</StepTitle>
        {[
          { n:'Hereditaria', t:' hereditaria,', l:'Hereditaria' },
          { n:'Adquirida',   t:' adquirida,',   l:'Adquirida'   },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            pushConclusion('Clasificación', op.t, op.l);
            addOverlays([]);
            setStep(fibrasTipo === 'Motora' ? 'Denervación' : 'Distribución_B');
          }} />
        ))}
      </div>
    );

    // ── Denervación (solo Motora)
    if (step === 'Denervación') return (
      <div>
        <NavRow onBack={() => goBack1('Clasificación')} onReset={resetAll} />
        <StepTitle>{dT('Denervación')}</StepTitle>
        {[
          { n:'Difusa Severa (++++)',       t:' con denervación difusa severa (++++)',       l:'Difusa Severa (++++)'       },
          { n:'Abundante Progresiva (+++)', t:' con denervación abundante progresiva (+++)', l:'Abundante Progresiva (+++)' },
          { n:'Activa Moderada (++)',       t:' con denervación activa moderada (++)',       l:'Activa Moderada (++)'       },
          // PENDIENTE (revisión clínica): "Leve (+/+)" escribe el MISMO texto que
          // "Activa Moderada (++)".
          { n:'Leve (+/+)',                 t:' con denervación activa moderada (++)',       l:'Leve (+/+)'                 },
          { n:'Inactiva',                   t:' sin denervación activa',                    l:'Inactiva'                   },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            pushConclusion('Denervación', op.t, op.l);
            addOverlays([]);
            setMultiSel([]);
            setStep('Distribución_M');
          }} />
        ))}
      </div>
    );

    // ── Distribución Motora (multi: Bulbar/Cervical/Torácica/Lumbar)
    if (step === 'Distribución_M') {
      const DISTRIB = ['Bulbar','Cervical','Torácica','Lumbar'];
      const toggle = (n) => {
        setMultiSel(p => {
          const ya = p.includes(n);
          // Usa el nombre directo (simétrico) igual que la móvil; Topografía lo convertirá si es Asimétrica
          if (ya) {
            setActiveOv(ov => ov.filter(k => k !== n));
          } else {
            setActiveOv(ov => ov.includes(n) ? ov : [...ov, n]);
          }
          return ya ? p.filter(x => x !== n) : [...p, n];
        });
      };
      const confirm = () => {
        if (!multiSel.length) return;
        const selY = joinConY(multiSel); // español (identidad); el display se une según idioma
        setLastDistribSel([...multiSel]);
        pushConclusion('Distribución', ` ${selY}`, selY, [...multiSel]);
        // Quitar los overlays temporales (simétricos); Topografía aplicará los definitivos
        setActiveOv(ov => ov.filter(k => !['Bulbar','Cervical','Torácica','Lumbar'].includes(k)));
        setMultiSel([]);
        setStep('Topografía_M');
      };
      return (
        <div>
          <NavRow onBack={() => { goBack1('Denervación'); setMultiSel([]); }} onReset={resetAll} />
          <StepTitle>{dT('Distribución')}</StepTitle>
          <p className="text-white/40 text-xs mb-2">{t(ui.seleccionaUnaOMas, lang)}</p>
          {DISTRIB.map(d => <MultiBtn key={d} label={dN(d)} selected={multiSel.includes(d)} onClick={() => toggle(d)} />)}
          <SiguienteBtn disabled={!multiSel.length} onClick={confirm} />
        </div>
      );
    }

    // ── Topografía Motora
    if (step === 'Topografía_M') {
      return (
        <div>
          <NavRow onBack={() => { goBack1('Distribución_M'); }} onReset={resetAll} />
          <StepTitle>{dT('Topografía')}</StepTitle>
          {[
            { n:'Simétrica',  t:' simétrica. ', l:'Simétrica'  },
            { n:'Asimétrica', t:' asimétrica. ',l:'Asimétrica' },
          ].map(op => (
            <CBtn key={op.n} label={dN(op.n)} onClick={() => {
              setSimetria(op.n);
              pushConclusion('Topografía', op.t, op.l);
              // Apply overlay keys based on symmetry + selected distributions
              const ovMap = SIMETRIA_OV[op.n] || {};
              const keys = lastDistribSel.map(d => ovMap[d]).filter(Boolean);
              addOverlays(keys);
              setStep('Reinervación');
            }} />
          ))}
        </div>
      );
    }

    // ── Reinervación (solo Motora)
    if (step === 'Reinervación') return (
      <div>
        <NavRow onBack={() => goBack1('Topografía_M')} onReset={resetAll} />
        <StepTitle>{dT('Reinervación')}</StepTitle>
        {[
          { n:'Abundante', t:'\n\nReinervación abundante; ', l:'Abundante' },
          { n:'Discreta',  t:'\n\nReinervación discreta; ',  l:'Discreta'  },
          { n:'Ausente',   t:'\n\nSin reinervación; ',       l:'Ausente'   },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            pushConclusion('Reinervación', op.t, op.l);
            addOverlays([]);
            setStep('Pronóstico_M');
          }} />
        ))}
      </div>
    );

    // ── Pronóstico Motora
    if (step === 'Pronóstico_M') return (
      <div>
        <NavRow onBack={() => goBack1('Reinervación')} onReset={resetAll} />
        <StepTitle>{dT('Pronóstico de recuperación')}</StepTitle>
        {[
          { n:'Completo',  t:'pronóstico de recuperación completo.',          l:'Completo'  },
          { n:'Pobre',     t:'pronóstico de recuperación pobre no funcional.',l:'Pobre'     },
          { n:'Nulo',      t:'pronóstico de recuperación nulo.',              l:'Nulo'      },
          { n:'Incierto',  t:'pronóstico de recuperación incierto.',          l:'Incierto'  },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            pushConclusion('Pronóstico', op.t, op.l);
            addOverlays([]);
            setStep('Final');
          }} />
        ))}
      </div>
    );

    // ── Distribución Sensitiva (single: Generalizada/Parcial)
    if (step === 'Distribución_B') return (
      <div>
        <NavRow onBack={() => goBack1('Clasificación')} onReset={resetAll} />
        <StepTitle>{dT('Distribución')}</StepTitle>
        {[
          { n:'Generalizada', t:' distribución generalizada', l:'Generalizada' },
          { n:'Parcial',      t:' distribución parcial',      l:'Parcial'      },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            pushConclusion('Distribución', op.t, op.l);
            addOverlays([]);
            setStep('Topografía_B');
          }} />
        ))}
      </div>
    );

    // ── Topografía Sensitiva
    if (step === 'Topografía_B') return (
      <div>
        <NavRow onBack={() => goBack1('Distribución_B')} onReset={resetAll} />
        <StepTitle>{dT('Topografía')}</StepTitle>
        {[
          { n:'Simétrica',  t:' simétrica. ', l:'Simétrica'  },
          { n:'Asimétrica', t:' asimétrica. ',l:'Asimétrica' },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            const ovKey = op.n === 'Asimétrica' ? 'AsSensitiva-Ganglio de la Raíz Dorsal' : 'Sensitiva-Ganglio de la Raíz Dorsal';
            setSimetria(op.n);
            pushConclusion('Topografía', op.t, op.l);
            // Reemplaza cualquier overlay sensitiva previo (el de Fibras) por el correcto según simetría
            setActiveOv(ov => {
              const sinSensitiva = ov.filter(k => !k.includes('Sensitiva'));
              return [...sinSensitiva, ovKey];
            });
            setOvHist(h => [...h, [ovKey]]);
            setStep('Pronóstico_B');
          }} />
        ))}
      </div>
    );

    // ── Pronóstico Sensitiva
    if (step === 'Pronóstico_B') return (
      <div>
        <NavRow onBack={() => goBack1('Topografía_B')} onReset={resetAll} />
        <StepTitle>{dT('Pronóstico de recuperación')}</StepTitle>
        {[
          { n:'Completo',  t:'\n\nPronóstico de recuperación completo.',          l:'Completo'  },
          { n:'Pobre',     t:'\n\nPronóstico de recuperación pobre no funcional.',l:'Pobre'     },
          { n:'Nulo',      t:'\n\nPronóstico de recuperación nulo.',              l:'Nulo'      },
          { n:'Incierto',  t:'\n\nPronóstico de recuperación incierto.',          l:'Incierto'  },
        ].map(op => (
          <CBtn key={op.n} label={dN(op.n)} onClick={() => {
            pushConclusion('Pronóstico', op.t, op.l);
            addOverlays([]);
            setStep('Final');
          }} />
        ))}
      </div>
    );

    // ── Final
    if (step === 'Final') {
      const backStep = fibrasTipo === 'Motora' ? 'Pronóstico_M' : 'Pronóstico_B';
      return (
        <div>
          <NavRow onBack={() => goBack1(backStep)} onReset={resetAll} onPdf={() => setPdfOpen(true)} />

          <ExportBar
            nombrePaciente={nombrePaciente}
            textoReporte={textoFinal}
            activeOv={activeOv}
            figuras={figuras}
            laminaSize={(() => { const w = laminaRef.current?.clientWidth || 690; return { w, h: Math.round(w * (2048/1582)) }; })()}
            listaVisual={listaVisual}
            imgLista={imgLista}
            comentarioLista={comentarioLista}
            onBack={() => goBack1(backStep)}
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
                    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} fill="none" viewBox="0 0 24 24" stroke="#f97316" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                    </svg>
                  </div>
                  <input type="file" accept="image/*" multiple style={{ display:'none' }} onChange={e => { Array.from(e.target.files||[]).forEach(f=>agregarFigura('circle',URL.createObjectURL(f))); e.target.value=''; }} />
                </label>
                <label style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:0, padding:'14px 8px', borderRadius:10, cursor:'pointer', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ width:52, height:52, borderRadius:4, border:'2px solid #f97316', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} fill="none" viewBox="0 0 24 24" stroke="#f97316" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                    </svg>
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
    }

    return null;
  };

  /* ── RENDER ── */
  return (
    <>
      <div style={{ position:'relative', zIndex:1, background:'#0a0a0a', display:'flex', flexDirection:'column', alignItems:'center', minHeight:'100vh' }}>

        {/* TOP BAR */}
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

        {/* CENTERED AREA */}
        <div style={{ flex:'0 0 auto', width:'100%', maxWidth:850, display:'flex', flexDirection:'column', padding:'12px 8px 0', boxSizing:'border-box' }}>

          {/* MENU + LAMINA ROW */}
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
              {/* image stack: base + overlays share identical dimensions */}
              <div style={{ position:'relative', width:'100%' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/NeuronopatiaImg/BP_Neuronopatia.png" alt="Neuronopatía" draggable={false}
                  style={{ display:'block', width:'100%', height:'auto' }} />
                {activeOv.map(k => {
                  const src = OVERLAYS_NEURO[k];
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
                    <div key={f.id} onMouseDown={e=>onFiguraMouseDown(e,f)} style={{ position:'absolute', left:f.x, top:f.y, zIndex:20, width:fw, height:fh, cursor:'grab', userSelect:'none' }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={f.src} alt="" draggable={false} style={{ width:'100%', height:'100%', objectFit:isSymbol?'contain':'cover', borderRadius:f.tipo==='circle'?'50%':0, border:isSymbol?'none':'1.5px solid gray', display:'block', pointerEvents:'none', transform:`rotate(${f.rotation ?? 0}deg)` }} />
                      <button onMouseDown={e=>e.stopPropagation()} onClick={e=>{ e.stopPropagation(); setCtxMenu({ id:f.id, x:e.clientX, y:e.clientY, isSymbol, src:f.src }); }}
                        style={{ position:'absolute', top:-8, right:-8, width:18, height:18, borderRadius:'50%', background:'#1e1e1e', border:'1px solid rgba(255,255,255,0.18)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', zIndex:22, padding:0 }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width={9} height={9} fill="none" viewBox="0 0 24 24" stroke="#aaa" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.364-6.364a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.414.586H8v-2.414a2 2 0 01.586-1.414z"/></svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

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
                          <span style={{ color:'#f97316', fontWeight:600 }}>{k}</span>{' - '}{v}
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
          onConfirm={url => { setFiguras(p=>p.map(f=>f.id===cropState.id?{...f,src:url}:f)); setCropState(null); }}
          onClose={() => setCropState(null)} />
      )}

      {/* Galería tablas */}
      {showGaleria && (
        <GaleriaTablas
          onSelect={url => { setImgLista({ src:url, file:null }); setShowGaleria(false); }}
          onClose={() => setShowGaleria(false)} />
      )}

      {/* Context menu símbolos */}
      {ctxMenu && (
        <>
          <div onClick={()=>setCtxMenu(null)} style={{ position:'fixed', inset:0, zIndex:9998 }} />
          <div onMouseDown={e=>e.stopPropagation()} style={{ position:'fixed', left:ctxMenu.x, top:ctxMenu.y, zIndex:9999, background:'#1e1e1e', border:'1px solid rgba(255,255,255,0.12)', borderRadius:10, padding:'6px 0', minWidth:170, boxShadow:'0 8px 32px rgba(0,0,0,0.55)', userSelect:'none' }}>
            <div style={{ padding:'4px 14px 8px', borderBottom:'1px solid rgba(255,255,255,0.08)', marginBottom:4 }}>
              <span style={{ color:'rgba(255,255,255,0.35)', fontSize:11 }}>{t(ui.simbolo, lang)}</span>
            </div>
            <div style={{ padding:'2px 8px', display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ color:'rgba(255,255,255,0.5)', fontSize:12, flex:1, paddingLeft:6 }}>{t(ui.tamano, lang)}</span>
              <button onClick={()=>redimensionarFigura(ctxMenu.id,-SIZE_STEP)} style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>−</button>
              <button onClick={()=>redimensionarFigura(ctxMenu.id,+SIZE_STEP)} style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>+</button>
            </div>
            {ctxMenu.isSymbol && (
              <div style={{ padding:'2px 8px', display:'flex', alignItems:'center', gap:6 }}>
                <span style={{ color:'rgba(255,255,255,0.5)', fontSize:12, flex:1, paddingLeft:6 }}>{t(ui.rotar, lang)}</span>
                <button onClick={()=>rotarFigura(ctxMenu.id,-ROTATE_STEP)} style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                </button>
                <button onClick={()=>rotarFigura(ctxMenu.id,+ROTATE_STEP)} style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
                </button>
              </div>
            )}
            {!ctxMenu.isSymbol && (
              <button onClick={()=>{ setCropState({id:ctxMenu.id,src:ctxMenu.src}); setCtxMenu(null); }} style={{ width:'100%', padding:'8px 14px', background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.75)', fontSize:13, textAlign:'left', display:'flex', alignItems:'center', gap:10 }}>
                <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.364-6.364a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.414.586H8v-2.414a2 2 0 01.586-1.414z"/></svg>
                {t(ui.editarFoto, lang)}
              </button>
            )}
            <div style={{ borderTop:'1px solid rgba(255,255,255,0.08)', margin:'6px 0 2px' }} />
            <button onClick={()=>{ eliminarFigura(ctxMenu.id); setCtxMenu(null); }} style={{ width:'100%', padding:'8px 14px', background:'none', border:'none', cursor:'pointer', color:'#f87171', fontSize:13, textAlign:'left', display:'flex', alignItems:'center', gap:10 }}>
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

