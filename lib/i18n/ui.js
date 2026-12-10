/**
 * Rótulos fijos de las pantallas de reporte (ES/EN).
 *
 * La primera parte es la misma que `ui` de la app
 * (MEDXproApp/src/translations/translations.ts); la segunda son rótulos
 * que solo existen en la web (modales, menú contextual, ExportBar, etc.).
 *
 * Uso: t(ui.tabReporte, lang)
 */
export const ui = {
  // ── Compartidos con la app ────────────────────────────────────────────
  diagnostico: { es: 'Diagnóstico', en: 'Diagnosis' },
  pacienteLabel: { es: 'Paciente:', en: 'Patient:' },
  tabReporte: { es: 'Reporte', en: 'Report' },
  tabLista: { es: 'Lista', en: 'List' },
  btnEditar: { es: 'Editar', en: 'Edit' },
  imagenListaOk: { es: '✓ Imagen lista seleccionada', en: '✓ List image selected' },
  imagenListaVacia: { es: 'Sin imagen seleccionada', en: 'No image selected' },
  btnAgregarComentario: { es: 'Agregar Comentario', en: 'Add Comment' },
  btnEditarComentario: { es: 'Editar Comentario', en: 'Edit Comment' },
  sinDatosLista: { es: 'Sin datos de lista.', en: 'No list data.' },
  agregarFigurasInstrucciones: {
    es: 'Agregar figuras al reporte\n(foto/imagen)',
    en: 'Add figures to the report\n(photo/image)',
  },
  avisoTextoManual: {
    es: 'Texto editado manualmente. El cambio de idioma no traduce este contenido automáticamente.',
    en: 'Manually edited text. Switching language does not automatically translate this content.',
  },
  btnSiguiente: { es: 'Siguiente ➔', en: 'Next ➔' },
  btnSaltar: { es: 'Saltar ➔', en: 'Skip ➔' },
  sinEspecificar: { es: 'Sin especificar', en: 'Not specified' },
  imagenSeleccionada: { es: '✓ Imagen seleccionada', en: '✓ Image selected' },
  quitarImagen: { es: 'Quitar imagen', en: 'Remove image' },
  tabGenerarLink: { es: 'Generar Link', en: 'Generate Link' },

  // ── Solo web: barra superior y botón de idioma ────────────────────────
  nombrePacientePlaceholder: { es: 'Nombre del paciente', en: 'Patient name' },
  traducirReporte: { es: 'Traducir reporte a inglés', en: 'Translate report to Spanish' },

  // ── Solo web: navegación de pasos ─────────────────────────────────────
  regresar: { es: 'Regresar', en: 'Back' },
  refrescar: { es: 'Refrescar', en: 'Reset' },
  exportarPdf: { es: 'Exportar PDF', en: 'Export PDF' },
  siguienteFlecha: { es: 'Siguiente →', en: 'Next →' },
  saltarFlecha: { es: 'Saltar →', en: 'Skip →' },
  gradoLabel: { es: 'Grado:', en: 'Grade:' },
  sinTopografia: { es: 'Sin topografía →', en: 'No topography →' },
  finalizarFlecha: { es: 'Finalizar →', en: 'Finish →' },
  sinDatosAun: { es: 'Sin datos aún.', en: 'No data yet.' },
  describeNivelToracica: { es: 'Describe nivel Torácica...', en: 'Describe thoracic level...' },
  seleccionaDermatomas: { es: 'Selecciona los dermatomas estimulados:', en: 'Select the stimulated dermatomes:' },
  seleccionaUnaOMas: { es: 'Selecciona una o más', en: 'Select one or more' },
  seleccionaUnoOMas: { es: 'Selecciona uno o más', en: 'Select one or more' },
  sinConclusiones: { es: 'Sin conclusiones aún.', en: 'No conclusions yet.' },

  // ── Solo web: figuras y símbolos ──────────────────────────────────────
  agregaFigurasImagen: { es: 'Agrega figuras al reporte (imagen)', en: 'Add figures to the report (image)' },
  figuraEnLamina: { es: 'figura en la lámina', en: 'figure on the sheet' },
  figurasEnLamina: { es: 'figuras en la lámina', en: 'figures on the sheet' },
  agregarSimbolo: { es: 'Agregar símbolo', en: 'Add symbol' },
  simbolo: { es: 'Símbolo', en: 'Symbol' },
  tamano: { es: 'Tamaño', en: 'Size' },
  rotar: { es: 'Rotar', en: 'Rotate' },
  editarFoto: { es: 'Editar foto', en: 'Edit photo' },
  eliminar: { es: 'Eliminar', en: 'Delete' },
  tabla: { es: 'Tabla', en: 'Table' },
  cambiarArte: { es: 'Cambiar arte de la base', en: 'Change base artwork' },
  arteBase: { es: 'Arte de la base', en: 'Base artwork' },
  arteEsquematico: { es: 'Esquemático', en: 'Schematic' },
  arteArtistico: { es: 'Artístico', en: 'Artistic' },

  // ── Solo web: recorte de imagen ───────────────────────────────────────
  recorteInstrucciones: { es: 'Arrastra para seleccionar el área a recortar', en: 'Drag to select the area to crop' },
  aplicarRecorte: { es: 'Aplicar recorte', en: 'Apply crop' },

  // ── Solo web: galería de tablas ───────────────────────────────────────
  seleccionaImagen: { es: 'Selecciona una imagen:', en: 'Select an image:' },
  buscarImagen: { es: 'Buscar imagen...', en: 'Search image...' },
  sinResultados: { es: 'Sin resultados.', en: 'No results.' },
  vistaPrevia: { es: 'Vista previa', en: 'Preview' },
  cerrarPreview: { es: 'Cerrar preview', en: 'Close preview' },
  seleccionarTabla: { es: 'Seleccionar esta tabla', en: 'Select this table' },

  // ── Solo web: modal de comentario ─────────────────────────────────────
  comentario: { es: 'Comentario', en: 'Comment' },
  comentarioAyuda: { es: 'Se agregará al informe como nota adicional', en: 'It will be added to the report as an additional note' },
  comentarioPlaceholder: { es: 'Escribe aquí tu comentario...', en: 'Write your comment here...' },

  // ── Solo web: botones genéricos ───────────────────────────────────────
  guardar: { es: 'Guardar', en: 'Save' },
  cancelar: { es: 'Cancelar', en: 'Cancel' },
  cerrar: { es: 'Cerrar', en: 'Close' },

  // ── Solo web: ExportBar (MenuBotones.jsx) ─────────────────────────────
  eligePlantilla: { es: 'Elige una plantilla', en: 'Choose a template' },
  plantillaA: { es: 'Plantilla A', en: 'Template A' },
  plantillaB: { es: 'Plantilla B', en: 'Template B' },
  plantillaC: { es: 'Plantilla C', en: 'Template C' },
  sinPlantilla: { es: 'Sin plantilla', en: 'No template' },
  cancelarMayus: { es: 'CANCELAR', en: 'CANCEL' },
  procesando: { es: 'Procesando…', en: 'Processing…' },
  reporteListo: { es: '¡Reporte listo!', en: 'Report ready!' },
  guardadoDescargas: { es: 'Guardado en Descargas', en: 'Saved to Downloads' },
  abrirMayus: { es: 'ABRIR', en: 'OPEN' },
  linkMayus: { es: 'LINK', en: 'LINK' },
  agregarReporteEnmg: { es: 'Agregar reporte de Electroneuromiografía', en: 'Add Electromyography report' },
  errorExportarPdf: { es: 'Error al exportar PDF: ', en: 'Error exporting PDF: ' },
};
