'use client';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { safeToken, safeDisplayName } from '@/lib/api/storage';

const DEFAULT_BUCKET = 'report-packages';
const SHARE_BASE     = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.medxproapp.com';
const MAX_FILES      = 10;

const EXPIRY_OPTIONS = [
  { value: '15d', label: '15 días' },
  { value: '30d', label: '30 días' },
  { value: '3m',  label: '3 meses' },
];

const toSafeToken = (s) =>
  (s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^\w.\-]/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '')
    || `archivo_${Date.now()}`;

const isMergeableFile = (f) => {
  const t = (f.type || '').toLowerCase();
  const n = (f.name || '').toLowerCase();
  if (t === 'application/pdf' || n.endsWith('.pdf')) return true;
  if (t.startsWith('image/')) return true;
  if (/\.(png|jpg|jpeg)$/.test(n)) return true;
  return false;
};

/* ─── Subida de un archivo al bucket ───────────────────────────────────────────
 * Vercel rechaza peticiones de más de 4.5 MB a las funciones del servidor, así que
 * un PDF grande (p. ej. ENMG con resultados del equipo, o varios PDFs unidos) fallaba
 * al pasar por /api/share/upload. Los archivos grandes se suben directo a Supabase con
 * una URL firmada (/api/share/signed-upload); los chicos siguen por la ruta de siempre.
 * Devuelve lo que espera /api/share/complete: { name, mime_type, size_bytes, storage_path }. */
const LIMITE_FUNCION_BYTES = 4 * 1024 * 1024;
const MAX_ARCHIVO_BYTES = 50 * 1024 * 1024;
const SIGNED_UPLOAD_BUCKET = 'report-packages'; // bucket de /api/share/signed-upload

async function leerJson(res) {
  try { return await res.json(); } catch { return null; }
}

async function subirArchivo({ blob, name, folder, bucket }) {
  const tamano = blob?.size ?? 0;
  const tipo = blob?.type || 'application/octet-stream';
  if (tamano > MAX_ARCHIVO_BYTES) throw new Error(`"${name}" pesa más de 50 MB`);

  // Archivo chico (o bucket distinto al de la URL firmada): ruta de siempre
  if (tamano <= LIMITE_FUNCION_BYTES || bucket !== SIGNED_UPLOAD_BUCKET) {
    const form = new FormData();
    form.append('file', blob, name);
    form.append('folder', folder);
    form.append('bucket', bucket);
    const res = await fetch('/api/share/upload', { method: 'POST', body: form });
    const data = await leerJson(res);
    if (!res.ok || !data?.ok) {
      const motivo = res.status === 413 ? 'el archivo es demasiado grande' : (data?.error || `error ${res.status}`);
      throw new Error(`No se pudo subir "${name}" (${motivo})`);
    }
    return { name: data.name, mime_type: data.mime_type, size_bytes: data.size_bytes, storage_path: data.path };
  }

  // Archivo grande: directo a Supabase con URL firmada (misma ruta y nombre visible que el servidor)
  const punto = name.lastIndexOf('.');
  const extension = punto >= 0 ? name.slice(punto) : '';
  const base = punto >= 0 ? name.slice(0, punto) : name;
  const storagePath = `${safeToken(folder)}/${Date.now()}_${safeToken(base)}${extension.replace(/[^\w.]/g, '')}`;
  const firmado = await fetch('/api/share/signed-upload', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: storagePath, upsert: true }),
  });
  const firma = await leerJson(firmado);
  if (!firmado.ok || !firma?.ok || !firma.signedUrl) {
    throw new Error(`No se pudo preparar la subida de "${name}" (${firma?.error || `error ${firmado.status}`})`);
  }
  const cuerpo = new FormData();
  cuerpo.append('cacheControl', '3600');
  cuerpo.append('', new File([blob], `${safeToken(base)}${extension}`, { type: tipo }));
  const subida = await fetch(firma.signedUrl, { method: 'PUT', body: cuerpo, headers: { 'x-upsert': 'true' } });
  if (!subida.ok) {
    const det = await leerJson(subida);
    throw new Error(`No se pudo subir "${name}" (${det?.message || det?.error || `error ${subida.status}`})`);
  }
  return {
    name: `${safeDisplayName(base)}${extension.replace(/[^\w.]/g, '')}`,
    mime_type: tipo,
    size_bytes: tamano,
    storage_path: `${SIGNED_UPLOAD_BUCKET}/${storagePath}`,
  };
}

async function mergeFilesToPdf(files) {
  const { PDFDocument } = await import('pdf-lib');
  const merged = await PDFDocument.create();

  for (const f of files) {
    const source = f.blob || f.file;
    const bytes = new Uint8Array(await source.arrayBuffer());
    const type = (f.type || '').toLowerCase();
    const name = (f.name || '').toLowerCase();

    if (type === 'application/pdf' || name.endsWith('.pdf')) {
      const src = await PDFDocument.load(bytes);
      const pages = await merged.copyPages(src, src.getPageIndices());
      pages.forEach((p) => merged.addPage(p));
    } else {
      const isPng = type === 'image/png' || name.endsWith('.png');
      const img = isPng ? await merged.embedPng(bytes) : await merged.embedJpg(bytes);
      const page = merged.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }
  }

  const pdfBytes = await merged.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

function FileRowUI({ file, onRemove, index, total, showOrder, onMoveUp, onMoveDown, aviso }) {
  const pct = Math.round((file.progress ?? 0) * 100);
  const isDone = file.status === 'done';
  const isError = file.status === 'error';
  const isUploading = file.status === 'uploading';
  const isImg = file.type?.startsWith('image/');
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  const canUp = showOrder && typeof index === 'number' && index > 0;
  const canDown = showOrder && typeof index === 'number' && typeof total === 'number' && index < total - 1;
  const estado = isDone ? 'Completado' : isError ? 'Error' : isUploading ? `Subiendo ${pct}%` : 'Pendiente';
  const tamano = file.size ? (file.size > 1048576 ? `${(file.size/1048576).toFixed(1)} MB` : `${Math.round(file.size/1024)} KB`) : '—';

  return (
    <div className={`bg-[#141414] border rounded-xl p-2 mb-2 ${file.previo ? 'border-orange-500/40' : 'border-[#2a2a2a]'}`}>
    <div className="flex items-center gap-3">
      {showOrder && (
        <div className="flex flex-col items-center gap-1 shrink-0">
          <button
            onClick={onMoveUp}
            disabled={!canUp}
            className={`w-7 h-6 rounded-md border border-[#333] bg-[#1a1a1a] text-white text-sm font-bold flex items-center justify-center ${!canUp ? 'opacity-30' : 'hover:bg-[#222]'}`}
          >↑</button>
          <span className="text-orange-400 text-[10px] font-bold">{(index ?? 0) + 1}</span>
          <button
            onClick={onMoveDown}
            disabled={!canDown}
            className={`w-7 h-6 rounded-md border border-[#333] bg-[#1a1a1a] text-white text-sm font-bold flex items-center justify-center ${!canDown ? 'opacity-30' : 'hover:bg-[#222]'}`}
          >↓</button>
        </div>
      )}
      <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#222] border border-[#333] flex items-center justify-center shrink-0">
        {isImg && file.thumbUrl
          ? <img src={file.thumbUrl} alt="" className="w-full h-full object-cover" />
          : <span className={`text-[10px] font-bold ${isPdf ? 'text-orange-400' : 'text-[#999]'}`}>{isPdf ? 'PDF' : 'FILE'}</span>}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-bold truncate">{file.name}</p>
        <p className="text-[#aaa] text-xs mt-0.5 truncate">
          {file.previo
            ? <>Generado antes{file.paciente ? ` · ${file.paciente}` : ''} · {estado}</>
            : <>{tamano} · {estado}</>}
        </p>
        <div className="w-full bg-white/10 rounded-full h-1.5 mt-1">
          <div className="bg-orange-500 h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      {onRemove && (
        <button onClick={onRemove} className="text-xs text-white border border-[#333] bg-[#1a1a1a] px-2.5 py-1.5 rounded-lg shrink-0">Quitar</button>
      )}
    </div>
      {/* Aviso dentro de la fila (p. ej. reporte previo de otro paciente) */}
      {aviso && (
        <div className="flex items-start gap-2 mt-2 pt-2 border-t border-[#2a2a2a] px-1">
          <span className="w-4 h-4 rounded-full bg-orange-500/20 text-orange-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-px">!</span>
          <p className="text-[11px] leading-snug text-[#ccc]">{aviso}</p>
        </div>
      )}
    </div>
  );
}

export default function LinkUploaderModal({
  pdfBlob,
  pdfFilename,
  nombrePaciente,
  session,
  onClose,
  studyKey,
  defaultTitle,
  fallbackTitle,
  initialJustReport = false,
  requireUserFileWhenNotJustReport = true,
  useSlugFallback = false,
  useOverlayLoader = false,
  bucket = DEFAULT_BUCKET,
  // Reportes generados antes que se envían en el mismo link (p. ej. ENMG + esquema anatómico):
  // [{ nombre, blob, paciente }]. Opcional; sin ellos el modal se comporta igual que siempre.
  archivosPrevios = [],
  onLinkCreado,     // se llama cuando el link quedó creado
  onQuitarPrevio,   // se llama si el usuario quita de la lista un reporte previo
}) {
  const [files, setFiles]           = useState(() => archivosPrevios.map((p, i) => ({
    id: `__previo_${i}__`, name: p.nombre, file: new File([p.blob], p.nombre, { type: 'application/pdf' }),
    type: 'application/pdf', size: p.blob?.size, thumbUrl: null, progress: 0, status: 'pending',
    previo: true, paciente: p.paciente || '',
  })));
  const [title, setTitle]           = useState(defaultTitle);
  const [montado, setMontado]       = useState(false); // el portal necesita document (solo en el navegador)
  useEffect(() => { setMontado(true); }, []);
  const [message, setMessage]       = useState('');
  const [expiry, setExpiry]         = useState('15d');
  const [justReport, setJustReport] = useState(archivosPrevios.length ? false : initialJustReport);
  // Aviso si un reporte previo es de otro paciente (comparación sin acentos ni mayúsculas)
  const normalizar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const previosOtroPaciente = archivosPrevios.filter((p) => p.paciente && nombrePaciente && normalizar(p.paciente) !== normalizar(nombrePaciente));
  // Paciente del link: el del reporte actual o, si quedó vacío, el del reporte generado antes
  // (sin paciente, la vista previa del link solo mostraba el nombre del médico)
  const pacienteLink = String(nombrePaciente || '').trim() || archivosPrevios.find((p) => p.paciente)?.paciente || '';
  const [generating, setGenerating] = useState(false);
  const [uploadPct, setUploadPct]   = useState(0);
  const [link, setLink]             = useState(null);
  const [mergeIntoOne, setMergeIntoOne] = useState(false);
  const fileInputRef = useRef(null);

  // El PDF del diagnóstico también se puede quitar (y volver a agregar)
  const [incluirDiagnostico, setIncluirDiagnostico] = useState(true);
  const userFiles = files.filter(f => f.id !== '__auto_report__');
  const atLimit = userFiles.length >= MAX_FILES;
  const piezas = (incluirDiagnostico ? 1 : 0) + userFiles.length; // archivos que se enviarían

  const quitarDiagnostico = () => {
    setIncluirDiagnostico(false);
    setJustReport(false);
    setFiles(prev => prev.filter(f => f.id !== '__auto_report__'));
  };
  const agregarDiagnostico = () => {
    setIncluirDiagnostico(true);
    if (mergeIntoOne) {
      setFiles(prev => prev.some(f => f.id === '__auto_report__') ? prev : [{
        id: '__auto_report__', name: pdfFilename, type: 'application/pdf', size: pdfBlob?.size,
        thumbUrl: null, progress: 0, status: 'pending', blob: pdfBlob, isAuto: true,
      }, ...prev]);
    }
  };

  const pickFiles = () => fileInputRef.current?.click();

  const onFileInputChange = (e) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';
    setFiles(prev => {
      const currentUserCount = prev.filter(f => f.id !== '__auto_report__').length;
      const toAdd = selected.slice(0, MAX_FILES - currentUserCount).map(f => ({
        id: `${Date.now()}_${Math.random()}`, name: f.name, file: f,
        type: f.type || 'application/octet-stream', size: f.size,
        thumbUrl: f.type?.startsWith('image/') ? URL.createObjectURL(f) : null,
        progress: 0, status: 'pending',
      }));
      return [...prev, ...toAdd];
    });
  };

  const removeFile = (id) => {
    if (id === '__auto_report__') return quitarDiagnostico();
    if (files.find(f => f.id === id)?.previo) onQuitarPrevio?.();
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const moveFile = (index, direction) => {
    setFiles(prev => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const updateProgress = (id, pct) => {
    setFiles(prev => {
      const updated = prev.map(f => f.id === id ? { ...f, progress: pct, status: pct >= 1 ? 'done' : 'uploading' } : f);
      const avg = updated.reduce((s, f) => s + (f.progress || 0), 0) / (updated.length || 1);
      setUploadPct(Math.round(avg * 100));
      return updated;
    });
  };

  const copyLink = () => link && navigator.clipboard.writeText(link).catch(() => {});

  // El PDF de diagnóstico auto siempre es mergeable (es PDF). Solo validamos los del usuario.
  const allUserMergeable = userFiles.length === 0 || userFiles.every(isMergeableFile);
  // Merge posible cuando hay al menos 2 archivos para unir (diagnóstico, si sigue incluido, + los del usuario)
  const canMerge = allUserMergeable && piezas >= 2;
  const showMergeToggle = userFiles.length >= 1 && allUserMergeable && piezas >= 2; // con 1 solo archivo no hay nada que unir
  const effectiveMerge = mergeIntoOne && canMerge && !justReport;

  const toggleMerge = () => {
    if (!canMerge) return;
    const nextActive = !mergeIntoOne;
    setMergeIntoOne(nextActive);
    if (nextActive) {
      // Al activar merge: incluir diagnóstico como primera fila reordenable (si no se quitó)
      setFiles(prev => {
        if (!incluirDiagnostico || prev.some(f => f.id === '__auto_report__')) return prev;
        const autoRow = {
          id: '__auto_report__',
          name: pdfFilename,
          type: 'application/pdf',
          size: pdfBlob?.size,
          thumbUrl: null,
          progress: 0,
          status: 'pending',
          blob: pdfBlob,
          isAuto: true,
        };
        return [autoRow, ...prev];
      });
    } else {
      // Al desactivar: quitar el diagnóstico de la lista (vuelve a mostrarse arriba como fila fija)
      setFiles(prev => prev.filter(f => f.id !== '__auto_report__'));
    }
  };

  // Si merge deja de ser válido (justReport ON, o el usuario quitó todos los archivos),
  // desactivarlo y sacar el diagnóstico de la lista.
  useEffect(() => {
    if (mergeIntoOne && (!canMerge || justReport)) {
      setMergeIntoOne(false);
      setFiles(prev => prev.filter(f => f.id !== '__auto_report__'));
    }
  }, [mergeIntoOne, canMerge, justReport]);

  const handleGenerate = async () => {
    setGenerating(true); setLink(null); setUploadPct(5);
    try {
      const doctor = [session?.user?.name, session?.user?.lastname].filter(Boolean).join(' ');
      const expirySeconds = expiry === '30d' ? 2592000 : expiry === '3m' ? 7776000 : 1296000;
      const finalTitle = (title.trim() || fallbackTitle).slice(0, 140);
      const finalMessage = message.trim() || '';
      const folder = toSafeToken(pacienteLink || 'paciente');

      const initRes = await fetch('/api/share/init', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: finalTitle, message: finalMessage || undefined, expiresInSeconds: expirySeconds, studyType: studyKey, patient: pacienteLink || null, doctor: doctor || null, doctorLogo: session?.user?.imageUrl || null }),
      });
      if (!initRes.ok) throw new Error('Error al inicializar link');
      const initData = await initRes.json();
      const { linkId } = initData;
      const slug = initData.slug;
      setUploadPct(15);

      const uploadedFiles = [];

      if (effectiveMerge) {
        // Modo unir todo: fusionar diagnóstico + archivos del usuario en un solo PDF
        // en el orden mostrado en la lista (files ya incluye el auto reordenado)
        setUploadPct(20);
        const orderedForMerge = files.map(f => f.id === '__auto_report__' ? { ...f, blob: pdfBlob } : f);
        // Nombre = primer archivo del usuario (ignora el diagnóstico auto).
        // Fallback: título del link o 'Documentos unidos'.
        // El servidor limpia el nombre visible (conserva espacios y acentos).
        const firstUserFile = files.find(f => f.id !== '__auto_report__');
        const rawName = firstUserFile?.name || title.trim() || 'Documentos unidos';
        const nameWithoutExt = rawName.replace(/\.[^./\\]+$/, '');
        const mergedName = nameWithoutExt + '.pdf';
        const mergedBlob = await mergeFilesToPdf(orderedForMerge);
        setUploadPct(50);

        uploadedFiles.push(await subirArchivo({ blob: mergedBlob, name: mergedName, folder, bucket }));
        setFiles(prev => prev.map(f => ({ ...f, progress: 1, status: 'done' })));
        setUploadPct(90);
      } else {
        // Modo normal: subir diagnóstico + archivos del usuario por separado
        const userFilesList = files.filter(f => f.id !== '__auto_report__');
        setFiles(() => {
          const auto = { id: '__auto_report__', name: pdfFilename, type: 'application/pdf', size: pdfBlob?.size, progress: 0.1, status: 'uploading', thumbUrl: null };
          const resto = userFilesList.map(f => ({ ...f, status: 'pending', progress: 0.1 }));
          if (!incluirDiagnostico) return resto; // el diagnóstico se quitó: solo los demás archivos
          return justReport ? [auto] : [auto, ...resto];
        });
        setUploadPct(20);

        if (incluirDiagnostico) {
          uploadedFiles.push(await subirArchivo({ blob: pdfBlob, name: pdfFilename, folder, bucket }));
          updateProgress('__auto_report__', 1);
        }
        setUploadPct(50);

        if (!justReport) {
          for (let i = 0; i < userFilesList.length; i++) {
            const f = userFilesList[i];
            updateProgress(f.id, 0.3);
            uploadedFiles.push(await subirArchivo({ blob: f.file, name: f.name, folder, bucket }));
            updateProgress(f.id, 1);
            setUploadPct(50 + Math.round(((i + 1) / userFilesList.length) * 40));
          }
        }
      }

      const completeRes = await fetch('/api/share/complete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkId, files: uploadedFiles }),
      });
      if (!completeRes.ok) throw new Error('Error al completar link');
      const completeData = await completeRes.json();
      setUploadPct(100);
      const fallback = useSlugFallback ? `${SHARE_BASE}/s/${slug || linkId}` : `${SHARE_BASE}/s/${linkId}`;
      setLink(completeData.url || fallback);
      onLinkCreado?.();
    } catch (e) {
      alert('Error al generar link: ' + e.message);
    } finally {
      setGenerating(false);
    }
  };

  const canGenerate = !generating && !link && piezas >= 1 && ( // con el link ya creado no se vuelve a generar (evita links duplicados)
    requireUserFileWhenNotJustReport ? (justReport || userFiles.length > 0) : true
  );

  // Se dibuja en <body> (portal): así queda encima de todo aunque el reporte que la abre esté
  // dentro de un contenedor con su propia capa (antes el encabezado de la página tapaba la ✕).
  const vista = (
    // items-start + my-auto (en la tarjeta): se centra cuando cabe y, si es más alta que la
    // pantalla, se puede desplazar hasta arriba (con items-center la parte superior y la ✕ quedaban fuera de alcance)
    <div className="fixed inset-0 bg-black/80 z-[99999] flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-[#111] border border-[#333] rounded-2xl w-full max-w-sm shadow-2xl relative my-auto">
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-[#222]">
          <div>
            <p className="text-orange-400 font-bold text-lg">Generar link</p>
            <p className="text-[#bbb] text-xs mt-0.5">Comparte el diagnóstico de forma segura</p>
          </div>
          <button onClick={onClose} className="text-white text-2xl font-bold leading-none ml-3">✕</button>
        </div>
        <div className="px-5 py-4 space-y-4">
          <button onClick={() => setJustReport(v => !v)} disabled={!incluirDiagnostico}
            title={!incluirDiagnostico ? 'Quitaste el PDF del diagnóstico' : undefined}
            className={`w-full flex items-center gap-3 bg-[#141414] border border-[#2a2a2a] px-4 py-2.5 rounded-full ${!incluirDiagnostico ? 'opacity-40 cursor-not-allowed' : ''}`}>
            <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 text-xs font-bold transition-colors ${justReport ? 'bg-orange-500 border-orange-500 text-white' : 'border-[#666]'}`}>{justReport ? '✓' : ''}</span>
            <span className="text-white text-sm font-semibold">Enviar sólo el PDF del diagnóstico</span>
          </button>
          <div className="border-t border-[#222] pt-4">
            <p className="text-white font-bold text-sm mb-3 text-center">Selecciona archivos</p>
            <div style={{ opacity: justReport ? 0.4 : 1, pointerEvents: justReport ? 'none' : 'auto' }}>
              <input ref={fileInputRef} type="file" multiple accept="image/*,.pdf,.doc,.docx,.txt,.csv" className="hidden" onChange={onFileInputChange} />
              <button onClick={pickFiles} disabled={atLimit} className={`w-full border border-dashed border-[#444] rounded-2xl py-5 flex flex-col items-center gap-2 bg-[#151515] hover:bg-[#1a1a1a] transition-colors ${atLimit ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <div className="w-12 h-12 rounded-full bg-[#222] border border-[#333] flex items-center justify-center">
                  <span className="text-white text-2xl font-bold leading-none">+</span>
                </div>
                <span className="text-white text-sm font-bold">Toca para elegir</span>
                <span className="text-[#999] text-xs">Imágenes · Archivos {atLimit ? '(límite alcanzado)' : ''}</span>
              </button>
            </div>
          </div>
          <div className="border-t border-[#222] pt-4">
            <p className="text-white font-bold text-sm mb-3 text-center">Archivos a subir</p>

            {/* Reportes generados antes que van en este mismo link (cada uno se marca en su fila) */}
            {files.some(f => f.previo) && (
              <p className="text-[#999] text-[11px] text-center -mt-1 mb-3">
                Se agregó el reporte que generaste antes. Puedes quitarlo si no corresponde.
              </p>
            )}

            {!effectiveMerge && incluirDiagnostico && !files.some(x => x.id === "__auto_report__") && ( /* si ya está en la lista de progreso, no se repite */
              <div className="flex items-center gap-3 bg-[#141414] border border-[#2a2a2a] rounded-xl p-2 mb-2">
                <div className="w-14 h-10 rounded-lg bg-[#222] border border-[#333] flex items-center justify-center shrink-0">
                  <span className="text-[10px] text-orange-400 font-bold">PDF</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-bold truncate">{pdfFilename}</p>
                  <p className="text-[#aaa] text-xs mt-0.5">PDF del diagnóstico · Auto</p>
                </div>
                {!generating && !link && (
                  <button onClick={quitarDiagnostico} className="text-xs text-white border border-[#333] bg-[#1a1a1a] px-2.5 py-1.5 rounded-lg shrink-0">Quitar</button>
                )}
              </div>
            )}
            {!incluirDiagnostico && !generating && !link && (
              // El diagnóstico se quitó: se puede volver a agregar
              <div className="flex items-center gap-3 border border-dashed border-[#333] rounded-xl p-2 mb-2">
                <div className="w-14 h-10 rounded-lg bg-[#181818] border border-[#2a2a2a] flex items-center justify-center shrink-0">
                  <span className="text-[10px] text-[#666] font-bold">PDF</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[#888] text-sm font-bold truncate line-through">{pdfFilename}</p>
                  <p className="text-[#777] text-xs mt-0.5">No se enviará el PDF del diagnóstico</p>
                </div>
                <button onClick={agregarDiagnostico} className="text-xs text-orange-400 border border-orange-500/40 bg-[#1a1a1a] px-2.5 py-1.5 rounded-lg shrink-0 hover:bg-orange-500/10">Volver a agregar</button>
              </div>
            )}

            {!justReport && showMergeToggle && (
              <button
                onClick={toggleMerge}
                disabled={!canMerge}
                className={`w-full flex items-start gap-3 bg-[#141414] border border-[#2a2a2a] px-3 py-2.5 rounded-xl mb-2 ${!canMerge ? 'opacity-55 cursor-not-allowed' : 'hover:bg-[#171717]'}`}
              >
                <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 text-xs font-bold mt-0.5 transition-colors ${mergeIntoOne ? 'bg-orange-500 border-orange-500 text-white' : 'border-[#666]'}`}>{mergeIntoOne ? '✓' : ''}</span>
                <div className="flex-1 text-left">
                  <p className="text-white text-sm font-semibold">Unir en un solo PDF</p>
                  <p className="text-[#999] text-[11px] mt-0.5">
                    {!canMerge
                      ? 'Agrega al menos 1 archivo para unirlo con el diagnóstico.'
                      : mergeIntoOne
                        ? 'Ordena con las flechas ↑ ↓ (incluye el diagnóstico). Se enviará un único PDF.'
                        : 'Combina el diagnóstico con tus archivos en un solo PDF.'}
                  </p>
                </div>
              </button>
            )}
            {!justReport && !allUserMergeable && userFiles.length >= 1 && (
              <p className="text-[#c88] text-[11px] text-center italic mb-2">
                La unión sólo está disponible con PDFs e imágenes.
              </p>
            )}

            {files.length > 0
              ? files.map((f, idx) => (
                  <FileRowUI
                    key={f.id}
                    file={f}
                    index={idx}
                    total={files.length}
                    showOrder={effectiveMerge && !generating}
                    onMoveUp={() => moveFile(idx, -1)}
                    onMoveDown={() => moveFile(idx, 1)}
                    onRemove={!generating && !link ? () => removeFile(f.id) : null}
                    aviso={f.previo && previosOtroPaciente.some(p => p.nombre === f.name)
                      ? `Es de otro paciente (${f.paciente}). Este link es de ${nombrePaciente}.`
                      : null}
                  />
                ))
              : <p className="text-[#bbb] text-xs text-center py-1">{justReport ? 'Se enviará únicamente el PDF.' : 'Sin archivos adicionales'}</p>
            }
          </div>
          <div className="border-t border-[#222] pt-4 space-y-3">
            <p className="text-white font-bold text-sm text-center">Opciones del link</p>
            <div>
              <p className="text-[#bbb] text-xs mb-1.5">Título</p>
              <input value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-[#222] border border-[#444] text-white text-sm rounded-xl px-3 py-2.5 outline-none focus:border-orange-500" />
            </div>
            <div>
              <p className="text-[#bbb] text-xs mb-1.5">Mensaje (opcional)</p>
              <textarea value={message} onChange={e => setMessage(e.target.value)} rows={3} placeholder="Saludos..." className="w-full bg-[#222] border border-[#444] text-white text-sm rounded-xl px-3 py-2.5 outline-none focus:border-orange-500 resize-none placeholder:text-[#666]" />
            </div>
            <div>
              <p className="text-[#bbb] text-xs mb-2">Caducidad</p>
              <div className="flex gap-2">
                {EXPIRY_OPTIONS.map(o => (
                  <button key={o.value} onClick={() => setExpiry(o.value)} className={`flex-1 py-2 rounded-full text-xs font-bold border transition-colors ${expiry === o.value ? 'bg-[#272015] border-orange-400 text-orange-300' : 'bg-[#1b1b1b] border-[#333] text-[#ddd]'}`}>{o.label}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-[#222] pt-4 flex flex-col items-center gap-4">
            <button onClick={handleGenerate} disabled={!canGenerate} className={`w-full py-3 rounded-xl font-bold text-white text-sm bg-orange-500 hover:bg-orange-600 transition-colors ${!canGenerate ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {generating ? "Generando…" : link ? "Link generado ✓" : "Generar link"}
            </button>
            {generating && !useOverlayLoader && (
              <div className="w-full">
                <div className="w-full bg-white/10 rounded-full h-2 mb-1">
                  <div className="bg-orange-500 h-2 rounded-full transition-all" style={{ width: `${uploadPct}%` }} />
                </div>
                <p className="text-slate-400 text-xs text-center">{uploadPct}%</p>
              </div>
            )}
            {link && !useOverlayLoader && (
              <div className="w-full space-y-2">
                <p className="text-green-400 text-xs font-bold text-center">¡Link generado!</p>
                <div className="flex gap-2">
                  <input readOnly value={link} className="flex-1 bg-[#1a1a1a] border border-[#333] text-white text-xs rounded-xl px-3 py-2.5 outline-none min-w-0" />
                  <button onClick={copyLink} className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors shrink-0">Copiar</button>
                </div>
              </div>
            )}
            {link && useOverlayLoader && (
              <div className="w-full bg-[#141414] border border-[#333] rounded-xl p-3 space-y-2">
                <p className="text-[#bbb] text-xs">Link generado</p>
                <div className="bg-[#1b1b1b] border border-[#333] rounded-lg px-3 py-2">
                  <p className="text-white text-xs break-all">{link}</p>
                </div>
                <button onClick={copyLink} className="w-full py-2 border border-[#333] bg-[#161616] text-white text-xs font-bold rounded-lg hover:bg-[#222] transition-colors">
                  Copiar link
                </button>
              </div>
            )}
          </div>
        </div>

        {useOverlayLoader && generating && (
          <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
            <div className="bg-[#111] border border-[#333] rounded-xl px-6 py-5 flex flex-col items-center gap-3 w-52">
              <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-white font-bold text-sm">Generando link…</p>
              <p className="text-[#bbb] text-xs">No cierres esta pantalla</p>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full transition-all" style={{ width: `${uploadPct}%` }} />
              </div>
              <p className="text-white text-xs font-bold">{uploadPct}%</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
  return montado ? createPortal(vista, document.body) : null;
}
