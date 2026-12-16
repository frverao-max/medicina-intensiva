import type { AnatomyModelId, PageKind, PageNode } from '../types/workspace';

interface SeedItem {
  id: string;
  parentId: string | null;
  title: string;
  icon: string;
  kind?: PageKind;
  expanded?: boolean;
  ticked?: boolean;
  tags?: string[];
  sessionDate?: string;
  speaker?: string;
  scheduleLabel?: string;
  anatomyModel?: AnatomyModelId;
  coverColor?: string;
  contentHtml?: string;
}

const now = Date.now();

function defaultHtml(title: string, icon: string, subtitle?: string): string {
  return `
<div class="callout callout-info"><strong>${icon} ${title}</strong> — ${
    subtitle ||
    'Capítulo listo para editar con libertad absoluta. Puedes escribir aquí durante tus pasadas, cambiar tipografía/colores, adjuntar PDFs/Word/PPT/Audio/Video o abrir el lienzo S Pen para esquemas a mano alzada.'
  }</div>
<h2>Resumen Clínico y Fisiopatología</h2>
<p>Comienza a escribir aquí o presiona <strong>/</strong> para insertar bloques (títulos, tablas, checklists, callouts clínicos o plantillas completas).</p>
<h2>Diagnóstico y Monitoreo en UCI</h2>
<ul>
  <li>Criterios diagnósticos y estratificación de severidad:</li>
  <li>Monitoreo multimodal / POCUS / laboratorio clave:</li>
</ul>
<h2>Manejo Terapéutico y Metas</h2>
<ol>
  <li>Estabilización inicial y soporte de órganos:</li>
  <li>Terapia dirigida y ajustes evolutivos:</li>
</ol>
<div class="callout callout-pearl"><strong>💡 Perlas docentes y bibliografía:</strong> Agrega aquí citas de papers, guías clínicas y comentarios del staff.</div>
`;
}

const SEEDS: SeedItem[] = [
  // =========================================================================
  // 1. PORTADA / CENTRO DE MANDO DEL BECADO
  // =========================================================================
  {
    id: 'inicio',
    parentId: null,
    title: 'Inicio · Subespecialidad UCI',
    icon: '🏥',
    kind: 'document',
    ticked: true,
    coverColor: 'linear-gradient(120deg, #0f2942 0%, #1d4e6e 60%, #2a6f8f 100%)',
    tags: ['General', 'Plan de Estudio'],
    contentHtml: `
<div class="callout callout-info"><strong>👋 Bienvenido a tu Workspace de Subespecialidad en Medicina Intensiva</strong><br/>Diseñado para un médico de urgencia cursando la subespecialidad: combina un <strong>libro vivo estilo Notion</strong>, <strong>apuntes extensos con S Pen (ecosistema Samsung)</strong>, agenda de <strong>clases y pasadas con adjuntos multimedia</strong>, <strong>simuladores clínicos interactivos</strong> y <strong>modelos de anatomía 3D</strong>.</div>
<h2>Cómo aprovechar este espacio con libertad absoluta</h2>
<ul>
  <li><strong>Barra lateral izquierda fija:</strong> Desglosa cualquier capítulo, sistema, clase o pasada. Haz clic en el <strong>tick (✓)</strong> de cualquier tema para abrirlo y fijarlo como pestaña activa en este panel derecho.</li>
  <li><strong>Libertad total de edición:</strong> Usa los botones <strong>+</strong> de cualquier nodo para crear subíndices infinitos, renombrar, duplicar, reordenar, eliminar o crear nuevas secciones raíz.</li>
  <li><strong>Clases y Pasadas ordenadas por Año → Mes → Día:</strong> En <em>Clases 12:00</em>, <em>Martes 16:00</em>, <em>Jueves JOURNAL</em>, <em>Sábados</em> y <em>Pasadas</em> puedes crear nuevas fechas en 1 clic y adjuntar <strong>PPT, PDF, Word, audios (o grabar voz en vivo), videos y apuntes S Pen</strong>.</li>
  <li><strong>Notas a mano alzada (S Pen / Samsung):</strong> Cambia a la pestaña <strong>✍️ Notas S Pen</strong> o activa la <strong>Vista Dividida</strong> para escribir con lápiz, sensibilidad de presión, rechazo de palma y papel rayado/cuadriculado/ECG mientras lees un PDF o tus apuntes.</li>
</ul>
<h2>Accesos Rápidos de Tu Rutina Semanal</h2>
<table>
  <thead>
    <tr><th>Instancia</th><th>Horario / Frecuencia</th><th>Qué guardar aquí</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Clases de las 12:00 pm</strong></td><td>Lunes a Viernes 12:00</td><td>PPT, PDF, audio grabado, notas rápidas y perlas</td></tr>
    <tr><td><strong>Clases de los martes 16:00</strong></td><td>Martes 16:00</td><td>Seminarios profundos, casos clínicos y esquemas S Pen</td></tr>
    <tr><td><strong>Clases de los jueves — JOURNAL</strong></td><td>Jueves</td><td>Paper PDF, análisis PICO, crítica metodológica y discusión</td></tr>
    <tr><td><strong>Clases de los sábados</strong></td><td>Sábados</td><td>Revisiones integradas, simulaciones y discusiones de tema</td></tr>
    <tr><td><strong>Pasadas</strong></td><td>Diarias / Turnos</td><td>Evolución A–H anonimizada, POCUS, pendientes y docencia</td></tr>
  </tbody>
</table>
<div class="callout callout-success"><strong>💾 Respaldo:</strong> Tus cambios se guardan automáticamente en tu dispositivo (IndexedDB) y puedes exportar/importar copias completas en JSON desde la barra superior en cualquier momento. Todo el código vive en tu repositorio privado de GitHub <code>frverao-max/medicina-intensiva</code>.</div>
`
  },

  // =========================================================================
  // 2. ACTIVIDAD ACADÉMICA Y CLÍNICA (CLASES + PASADAS)
  // =========================================================================
  {
    id: 'sec-academico',
    parentId: null,
    title: 'Actividad Académica y Pasadas',
    icon: '🗓️',
    kind: 'section',
    expanded: true,
    tags: ['Académico', 'Docencia']
  },
  {
    id: 'clases-12',
    parentId: 'sec-academico',
    title: 'Clases de las 12:00 pm',
    icon: '🕛',
    kind: 'class_series',
    expanded: false,
    scheduleLabel: '12:00 pm',
    tags: ['Clases 12:00'],
    contentHtml: `
<div class="callout callout-info"><strong>🕛 Clases de las 12:00 pm</strong> — Organizadas automáticamente por <strong>Año → Mes → Día</strong>. Usa el botón <strong>"+ Nueva sesión con fecha"</strong> arriba para registrar una clase nueva con su plantilla y espacio para PPT, PDF, audios, videos y notas S Pen.</div>
<p>Aquí puedes mantener el índice maestro de exposiciones del bloque de mediodía, docentes y temas pendientes por repasar.</p>
`
  },
  {
    id: 'clases-12-2026',
    parentId: 'clases-12',
    title: '2026',
    icon: '📅',
    kind: 'section',
    expanded: true
  },
  {
    id: 'clases-12-2026-12',
    parentId: 'clases-12-2026',
    title: 'Diciembre 2026',
    icon: '🗂️',
    kind: 'section',
    expanded: true
  },
  {
    id: 'clases-12-ejemplo',
    parentId: 'clases-12-2026-12',
    title: '16 Dic · Interacción Corazón-Pulmón en VM',
    icon: '🎓',
    kind: 'class_session',
    sessionDate: '2026-12-16',
    speaker: 'Staff UCI',
    scheduleLabel: '12:00 pm',
    tags: ['Clases 12:00', 'Cardiovascular', 'Respiratorio'],
    contentHtml: `
<div class="callout callout-info"><strong>🎓 Clase 12:00 pm · 16 Diciembre 2026</strong> — Adjunta el PPT, PDF, audio o video en la pestaña <strong>📎 Adjuntos</strong> y dibuja las curvas de retorno venoso en <strong>✍️ Notas S Pen</strong>.</div>
<h2>Conceptos Clave</h2>
<ul>
  <li>Efecto de la presión positiva intratorácica sobre la precarga del VD (disminución del gradiente Pmsf − PVC) y la postcarga del VI (disminución de la presión transmural).</li>
  <li>Efecto de la PEEP y del volumen corriente sobre la resistencia vascular pulmonar (zona de West y postcarga del VD).</li>
  <li>Predicción dinámica de respuesta a fluidos: VPP, VVS, maniobra de elevación pasiva de piernas (PLR) y test de oclusión al final de espiración (EEOT).</li>
</ul>
<div class="callout callout-pearl"><strong>💡 Perla docente:</strong> Antes de indicar volumen en un paciente ventilado con VPP &gt; 13%, verifica siempre ritmo sinusal, ausencia de esfuerzo inspiratorio espontáneo, Vt ≥ 8 mL/kg (o interpreta el tidal volume challenge) y ausencia de falla de VD.</div>
`
  },

  {
    id: 'clases-martes-16',
    parentId: 'sec-academico',
    title: 'Clases de los martes 16:00',
    icon: '🕓',
    kind: 'class_series',
    expanded: false,
    scheduleLabel: 'Martes 16:00',
    tags: ['Martes 16:00'],
    contentHtml: `
<div class="callout callout-info"><strong>🕓 Clases de los martes 16:00</strong> — Seminarios y revisiones temáticas semanales organizadas por Año → Mes → Día. Presiona <strong>"+ Nueva sesión con fecha"</strong> para agregar la clase de cada martes.</div>
`
  },
  {
    id: 'clases-martes-2026',
    parentId: 'clases-martes-16',
    title: '2026',
    icon: '📅',
    kind: 'section',
    expanded: true
  },
  {
    id: 'clases-martes-2026-12',
    parentId: 'clases-martes-2026',
    title: 'Diciembre 2026',
    icon: '🗂️',
    kind: 'section',
    expanded: true
  },
  {
    id: 'clases-martes-ejemplo',
    parentId: 'clases-martes-2026-12',
    title: '15 Dic · Monitoreo Multimodal en TEC Grave',
    icon: '🎓',
    kind: 'class_session',
    sessionDate: '2026-12-15',
    speaker: 'Equipo Neurocrítico',
    scheduleLabel: 'Martes 16:00',
    tags: ['Martes 16:00', 'Neurocrítico'],
    contentHtml: `
<div class="callout callout-info"><strong>🎓 Martes 16:00 · 15 Diciembre 2026</strong> — Seminario de Neurointensivismo.</div>
<h2>Puntos Centrales</h2>
<ul>
  <li>Umbral de PIC (&gt; 22 mmHg sostenida) y PPC objetivo (60–70 mmHg según estado de autorregulación / PRx).</li>
  <li>Integración de PtiO₂ (meta &gt; 20 mmHg), Doppler transcraneal y EEG continuo para crisis no convulsivas.</li>
  <li>Escalonamiento SIBICC (Tier 0 → Tier 1 → Tier 2 → Tier 3).</li>
</ul>
`
  },

  {
    id: 'clases-jueves-journal',
    parentId: 'sec-academico',
    title: 'Clases de los jueves · JOURNAL',
    icon: '📰',
    kind: 'class_series',
    expanded: false,
    scheduleLabel: 'Jueves JOURNAL',
    tags: ['Journal Club'],
    contentHtml: `
<div class="callout callout-pearl"><strong>📰 Journal Club de los Jueves</strong> — Espacio dedicado a lectura crítica de ensayos clínicos (NEJM, JAMA, Lancet, ICM, AJRCCM). Adjunta el PDF del paper, la presentación PPT y tu ficha PICO estructurada por Año → Mes → Jueves.</div>
`
  },
  {
    id: 'clases-jueves-2026',
    parentId: 'clases-jueves-journal',
    title: '2026',
    icon: '📅',
    kind: 'section',
    expanded: true
  },
  {
    id: 'clases-jueves-2026-12',
    parentId: 'clases-jueves-2026',
    title: 'Diciembre 2026',
    icon: '🗂️',
    kind: 'section',
    expanded: true
  },
  {
    id: 'clases-jueves-ejemplo',
    parentId: 'clases-jueves-2026-12',
    title: '17 Dic · Lectura Crítica (Plantilla PICO)',
    icon: '📄',
    kind: 'class_session',
    sessionDate: '2026-12-17',
    speaker: 'Becado UCI',
    scheduleLabel: 'Jueves JOURNAL',
    tags: ['Journal Club', 'Evidencia'],
    contentHtml: `
<div class="callout callout-pearl"><strong>📰 Journal Club · Jueves 17 Diciembre 2026</strong> — Sube el PDF del artículo en la pestaña <strong>📎 Adjuntos</strong> y discute el PICO abajo.</div>
<table>
  <thead><tr><th>PICO</th><th>Detalle del Estudio</th></tr></thead>
  <tbody>
    <tr><td><strong>Población</strong></td><td>Pacientes adultos en UCI con…</td></tr>
    <tr><td><strong>Intervención</strong></td><td></td></tr>
    <tr><td><strong>Comparador</strong></td><td></td></tr>
    <tr><td><strong>Outcome Primario</strong></td><td>Mortalidad a 28 / 90 días · Días libres de VM</td></tr>
  </tbody>
</table>
<h2>Validez Interna y Discusión del Grupo</h2>
<p>Anota aquí los sesgos discutidos, fragilidad estadística y si el estudio modifica nuestra práctica en la unidad.</p>
`
  },

  {
    id: 'clases-sabados',
    parentId: 'sec-academico',
    title: 'Clases de los sábados',
    icon: '🌅',
    kind: 'class_series',
    expanded: false,
    scheduleLabel: 'Sábados',
    tags: ['Sábados'],
    contentHtml: `
<div class="callout callout-info"><strong>🌅 Clases de los sábados</strong> — Revisiones integradoras, casos clínicos complejos y talleres de fin de semana ordenados por Año → Mes → Sábado.</div>
`
  },
  {
    id: 'clases-sabados-2026',
    parentId: 'clases-sabados',
    title: '2026',
    icon: '📅',
    kind: 'section',
    expanded: true
  },
  {
    id: 'clases-sabados-2026-12',
    parentId: 'clases-sabados-2026',
    title: 'Diciembre 2026',
    icon: '🗂️',
    kind: 'section',
    expanded: true
  },
  {
    id: 'clases-sabados-ejemplo',
    parentId: 'clases-sabados-2026-12',
    title: '19 Dic · Taller Integrado de Shock y POCUS',
    icon: '🎓',
    kind: 'class_session',
    sessionDate: '2026-12-19',
    speaker: 'Docentes UCI',
    scheduleLabel: 'Sábados',
    tags: ['Sábados', 'POCUS', 'Cardiovascular'],
    contentHtml: defaultHtml(
      'Taller Integrado de Shock y POCUS',
      '🌅',
      'Clase de sábado. Adjunta videos de eco, diapositivas PPT, audios y usa el lienzo S Pen para tus esquemas.'
    )
  },

  {
    id: 'pasadas',
    parentId: 'sec-academico',
    title: 'Pasadas',
    icon: '📋',
    kind: 'class_series',
    expanded: false,
    scheduleLabel: 'Pasada Clínica',
    tags: ['Pasadas'],
    contentHtml: `
<div class="callout callout-success"><strong>📋 Pasadas Clínicas de UCI</strong> — Registro diario ordenado por <strong>Año → Mes → Día</strong>. Crea una nueva pasada en 1 clic con la plantilla A–H, adjunta fotos/videos de curvas o POCUS (siempre anonimizados), graba audios de perlas docentes y toma apuntes rápidos con tu S Pen.</div>
`
  },
  {
    id: 'pasadas-2026',
    parentId: 'pasadas',
    title: '2026',
    icon: '📅',
    kind: 'section',
    expanded: true
  },
  {
    id: 'pasadas-2026-12',
    parentId: 'pasadas-2026',
    title: 'Diciembre 2026',
    icon: '🗂️',
    kind: 'section',
    expanded: true
  },
  {
    id: 'pasada-ejemplo',
    parentId: 'pasadas-2026-12',
    title: '16 Dic · Pasada UCI — Turno Diurno',
    icon: '🩺',
    kind: 'pasada',
    sessionDate: '2026-12-16',
    speaker: 'Residente / Staff UCI',
    scheduleLabel: 'Pasada Clínica',
    tags: ['Pasadas', 'UCI'],
    contentHtml: `
<div class="callout callout-info"><strong>📋 Pasada UCI · 16 Diciembre 2026</strong> — Recuerda mantener siempre los datos clínicos anonimizados.</div>
<h2>Aprendizajes y Casos Destacados de la Pasada</h2>
<table>
  <thead>
    <tr><th>Cama / Fenotipo</th><th>Fisiopatología / Monitoreo clave</th><th>Conducta y Perla Docente</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Caso 1 · SDRA grave</strong></td><td>Driving pressure 13 cmH₂O · PaFi 115 · Prono 16h</td><td>Evaluar reclutabilidad (índice R/I) antes de subir PEEP</td></tr>
    <tr><td><strong>Caso 2 · Shock séptico</strong></td><td>Noradrenalina 0,35 µg/kg/min · Cap refill 4s · VTI 14 cm</td><td>Agregar vasopresina precoz e hidrocortisona en shock refractario</td></tr>
  </tbody>
</table>
<h2>Tareas de Estudio Post-Pasada</h2>
<ul class="checklist">
  <li><input type="checkbox" /> Revisar criterios de extubación y cuff-leak test</li>
  <li><input type="checkbox" /> Repasar ajuste de meropenem en TRRC</li>
</ul>
`
  },

  // =========================================================================
  // 3. FISIOLOGÍA APLICADA A MEDICINA INTENSIVA (COMO UN LIBRO)
  // =========================================================================
  {
    id: 'sec-fisiologia',
    parentId: null,
    title: 'Fisiología Aplicada a UCI',
    icon: '🧬',
    kind: 'section',
    expanded: false,
    tags: ['Fisiología']
  },
  {
    id: 'fis-cardio',
    parentId: 'sec-fisiologia',
    title: 'Cap. 1 · Fisiología Cardiovascular y Hemodinamia',
    icon: '❤️',
    kind: 'document',
    expanded: false,
    tags: ['Fisiología', 'Cardiovascular']
  },
  {
    id: 'fis-cardio-starling',
    parentId: 'fis-cardio',
    title: '1.1 Frank-Starling, Precarga y Retorno Venoso (Guyton)',
    icon: '📈',
    kind: 'document',
    tags: ['Fisiología', 'Hemodinamia'],
    contentHtml: `
<div class="callout callout-info"><strong>📐 Ecuación de Guyton del Retorno Venoso:</strong> <code>RV = (Pmsf − PVC) / Rrv</code>. El gasto cardíaco en estado estacionario es el punto de intersección entre la curva de función cardíaca (Frank-Starling) y la curva de retorno venoso.</div>
<h2>Determinantes del Volumen Sistólico</h2>
<ul>
  <li><strong>Precarga:</strong> Estrés de pared telediastólico (volumen estresado vs no estresado venoso).</li>
  <li><strong>Contractilidad (Inotropismo):</strong> Pendiente de la relación presión-volumen de fin de sístole (Ees).</li>
  <li><strong>Postcarga:</strong> Elastancia arterial efectiva (Ea) e impedancia aórtica.</li>
</ul>
<h2>Acoplamiento Ventrículo-Arterial (Ea / Ees)</h2>
<p>En condiciones óptimas la relación Ea/Ees ≈ 0,6–1,2. En shock séptico con vasoplejia extrema o miocardiopatía séptica, el desacoplamiento deteriora la eficiencia mecánica y el transporte de oxígeno.</p>
`
  },
  {
    id: 'fis-cardio-micro',
    parentId: 'fis-cardio',
    title: '1.2 Microcirculación, Glucocálix y Transporte de O₂ (DO₂/VO₂)',
    icon: '🔬',
    kind: 'document',
    tags: ['Fisiología', 'Shock']
  },
  {
    id: 'fis-cardio-acoplamiento',
    parentId: 'fis-cardio',
    title: '1.3 Interacción Corazón-Pulmón y Respuesta a Volumen',
    icon: '🔄',
    kind: 'document',
    tags: ['Fisiología', 'Hemodinamia', 'Respiratorio']
  },

  {
    id: 'fis-resp',
    parentId: 'sec-fisiologia',
    title: 'Cap. 2 · Fisiología Respiratoria e Intercambio Gaseoso',
    icon: '🫁',
    kind: 'document',
    expanded: false,
    tags: ['Fisiología', 'Respiratorio']
  },
  {
    id: 'fis-resp-mecanica',
    parentId: 'fis-resp',
    title: '2.1 Mecánica Pulmonar y Ecuación del Movimiento',
    icon: '⚙️',
    kind: 'document',
    tags: ['Fisiología', 'Ventilación'],
    contentHtml: `
<div class="callout callout-info"><strong>📐 Ecuación del Movimiento del Sistema Respiratorio:</strong><br/><code>P_aw = (Flujo × R_aw) + (Volumen / C_rs) + PEEP_total</code></div>
<h2>Conceptos Fundamentales para la Cama del Paciente</h2>
<ul>
  <li><strong>Compliance estática (C_rs):</strong> <code>Vt / (Pplat − PEEP_total)</code>. Normal ventilado: 50–80 mL/cmH₂O; en SDRA suele caer &lt; 40 mL/cmH₂O.</li>
  <li><strong>Driving Pressure (ΔP):</strong> <code>Pplat − PEEP_total = Vt / C_rs</code>. Meta protectora &lt; 15 cmH₂O (ideal &lt; 13 cmH₂O).</li>
  <li><strong>Resistencia de vía aérea (R_aw):</strong> <code>(Ppeak − Pplat) / Flujo</code>. Un gradiente Ppeak–Pplat elevado (&gt; 5 cmH₂O) apunta a broncoespasmo, secreciones, tubo acodado o mordido.</li>
  <li><strong>Constante de tiempo (τ = R × C):</strong> Se requieren 3τ para vaciar ~95% del volumen inspirado; si el tiempo espiratorio es menor, aparece <strong>Auto-PEEP</strong>.</li>
</ul>
`
  },
  {
    id: 'fis-resp-vq',
    parentId: 'fis-resp',
    title: '2.2 Relación V/Q, Shunt, Espacio Muerto y Curva Hb-O₂',
    icon: '🫧',
    kind: 'document',
    tags: ['Fisiología', 'Respiratorio']
  },
  {
    id: 'fis-resp-control',
    parentId: 'fis-resp',
    title: '2.3 Control Neural de la Ventilación, Drive y P0.1',
    icon: '🧠',
    kind: 'document',
    tags: ['Fisiología', 'Respiratorio']
  },

  {
    id: 'fis-neuro',
    parentId: 'sec-fisiologia',
    title: 'Cap. 3 · Neurofisiología y Perfusión Cerebral',
    icon: '🧠',
    kind: 'document',
    expanded: false,
    tags: ['Fisiología', 'Neurocrítico']
  },
  {
    id: 'fis-neuro-monro',
    parentId: 'fis-neuro',
    title: '3.1 Doctrina Monro-Kellie, PIC, PPC y Autorregulación',
    icon: '⚖️',
    kind: 'document',
    tags: ['Fisiología', 'Neurocrítico']
  },
  {
    id: 'fis-neuro-metabolismo',
    parentId: 'fis-neuro',
    title: '3.2 Metabolismo Cerebral, Acoplamiento Flujo-Metabolismo y BHE',
    icon: '⚡',
    kind: 'document',
    tags: ['Fisiología', 'Neurocrítico']
  },

  {
    id: 'fis-renal',
    parentId: 'sec-fisiologia',
    title: 'Cap. 4 · Fisiología Renal, Agua y Electrolitos',
    icon: '💧',
    kind: 'document',
    expanded: false,
    tags: ['Fisiología', 'Renal']
  },
  {
    id: 'fis-renal-tfg',
    parentId: 'fis-renal',
    title: '4.1 Filtración Glomerular, Perfusión Renal y Función Tubular',
    icon: '🧪',
    kind: 'document',
    tags: ['Fisiología', 'Renal']
  },
  {
    id: 'fis-renal-agua',
    parentId: 'fis-renal',
    title: '4.2 Osmolalidad, ADH y Manejo de Sodio y Potasio',
    icon: '🧂',
    kind: 'document',
    tags: ['Fisiología', 'Metabólico']
  },

  {
    id: 'fis-acidobase',
    parentId: 'sec-fisiologia',
    title: 'Cap. 5 · Equilibrio Ácido-Base (Henderson & Stewart)',
    icon: '⚗️',
    kind: 'document',
    expanded: false,
    tags: ['Fisiología', 'Metabólico']
  },
  {
    id: 'fis-ab-henderson',
    parentId: 'fis-acidobase',
    title: '5.1 Enfoque Clásico, Anión Gap Corregido y Delta-Delta',
    icon: '🧮',
    kind: 'document',
    tags: ['Fisiología', 'Ácido-Base']
  },
  {
    id: 'fis-ab-stewart',
    parentId: 'fis-acidobase',
    title: '5.2 Enfoque Físico-Químico de Stewart (SID, ATOT, pCO₂)',
    icon: '🔬',
    kind: 'document',
    tags: ['Fisiología', 'Ácido-Base']
  },

  {
    id: 'fis-endo-gi-inmuno',
    parentId: 'sec-fisiologia',
    title: 'Cap. 6 · Endocrinología del Estrés, GI/Hepático e Inmunocoagulación',
    icon: '🛡️',
    kind: 'document',
    expanded: false,
    tags: ['Fisiología', 'Endocrino', 'GI', 'Hematología']
  },
  {
    id: 'fis-endo-estres',
    parentId: 'fis-endo-gi-inmuno',
    title: '6.1 Respuesta Neuroendocrina al Estrés y Catabolismo Crítico',
    icon: '⚡',
    kind: 'document',
    tags: ['Fisiología', 'Endocrino']
  },
  {
    id: 'fis-gi-hepatico',
    parentId: 'fis-endo-gi-inmuno',
    title: '6.2 Circulación Esplácnica, Barrera Intestinal y Metabolismo Hepático',
    icon: '🧬',
    kind: 'document',
    tags: ['Fisiología', 'GI']
  },
  {
    id: 'fis-coag-inmuno',
    parentId: 'fis-endo-gi-inmuno',
    title: '6.3 Inmunidad en Sepsis, Endotelio y Modelo Celular de la Coagulación',
    icon: '🩸',
    kind: 'document',
    tags: ['Fisiología', 'Hematología', 'Infectología']
  },

  // =========================================================================
  // 4. PROBLEMAS POR SISTEMAS (TODAS LAS COMBINACIONES)
  // =========================================================================
  {
    id: 'sec-sistemas',
    parentId: null,
    title: 'Problemas por Sistemas',
    icon: '🩺',
    kind: 'section',
    expanded: true,
    tags: ['Sistemas', 'Patología']
  },

  // 4.1 NEUROLOGÍA / NEUROCRÍTICO / NEUROCIRUGÍA
  {
    id: 'sis-neuro',
    parentId: 'sec-sistemas',
    title: 'Neurología · Neurocrítico · Neurocirugía',
    icon: '🧠',
    kind: 'section',
    expanded: false,
    tags: ['Neurología', 'Neurocrítico', 'Neurocirugía']
  },
  {
    id: 'sis-neuro-critico',
    parentId: 'sis-neuro',
    title: 'Neurocrítico',
    icon: '🚨',
    kind: 'section',
    expanded: false,
    tags: ['Neurocrítico']
  },
  { id: 'pat-tec', parentId: 'sis-neuro-critico', title: 'TEC Grave y Manejo de Hipertensión Intracraneana (HIC)', icon: '📄', tags: ['Neurocrítico', 'Trauma'] },
  { id: 'pat-acv', parentId: 'sis-neuro-critico', title: 'ACV Isquémico Agudo (Trombólisis / Trombectomía / Edema Maligno)', icon: '📄', tags: ['Neurocrítico', 'Neurología'] },
  { id: 'pat-hic', parentId: 'sis-neuro-critico', title: 'Hemorragia Intracerebral (HIC) Espontánea', icon: '📄', tags: ['Neurocrítico'] },
  { id: 'pat-hsa', parentId: 'sis-neuro-critico', title: 'Hemorragia Subaracnoidea (HSA) Aneurismática y Vasoespasmo', icon: '📄', tags: ['Neurocrítico', 'Neurocirugía'] },
  { id: 'pat-ee', parentId: 'sis-neuro-critico', title: 'Estado Epiléptico (Refractario y Superrefractario)', icon: '📄', tags: ['Neurocrítico', 'Neurología'] },
  { id: 'pat-ehi', parentId: 'sis-neuro-critico', title: 'Encefalopatía Hipóxico-Isquémica Post-PCR y Neuropronóstico', icon: '📄', tags: ['Neurocrítico', 'Cardiovascular'] },
  { id: 'pat-delirium', parentId: 'sis-neuro-critico', title: 'Delirium, Agitación y Encefalopatía Asociada a Sepsis', icon: '📄', tags: ['Neurocrítico'] },
  { id: 'pat-muerte-enc', parentId: 'sis-neuro-critico', title: 'Muerte Encefálica y Mantenimiento del Donante', icon: '📄', tags: ['Neurocrítico'] },

  {
    id: 'sis-neuro-clinica',
    parentId: 'sis-neuro',
    title: 'Neurología en UCI',
    icon: '⚡',
    kind: 'section',
    expanded: false,
    tags: ['Neurología']
  },
  { id: 'pat-meningitis', parentId: 'sis-neuro-clinica', title: 'Meningitis Bacteriana y Encefalitis Grave (Viral / Autoinmune)', icon: '📄', tags: ['Neurología', 'Infectología'] },
  { id: 'pat-gbs', parentId: 'sis-neuro-clinica', title: 'Síndrome de Guillain-Barré y Neuropatías Agudas', icon: '📄', tags: ['Neurología'] },
  { id: 'pat-miastenia', parentId: 'sis-neuro-clinica', title: 'Crisis Miasténica', icon: '📄', tags: ['Neurología'] },
  { id: 'pat-dauci', parentId: 'sis-neuro-clinica', title: 'Debilidad Adquirida en UCI (Polineuropatía / Miopatía Crítica)', icon: '📄', tags: ['Neurología'] },
  { id: 'pat-tvc', parentId: 'sis-neuro-clinica', title: 'Trombosis Venosa Cerebral (TVC)', icon: '📄', tags: ['Neurología', 'Hematología'] },

  {
    id: 'sis-neuro-cx',
    parentId: 'sis-neuro',
    title: 'Neurocirugía Crítica',
    icon: '🛠️',
    kind: 'section',
    expanded: false,
    tags: ['Neurocirugía']
  },
  { id: 'pat-dve', parentId: 'sis-neuro-cx', title: 'Drenaje Ventricular Externo (DVE), Hidrocefalia y Ventriculitis', icon: '📄', tags: ['Neurocirugía'] },
  { id: 'pat-neuromonitoreo', parentId: 'sis-neuro-cx', title: 'Neuromonitoreo Multimodal (PIC, PtiO₂, DTC, EEGc)', icon: '📄', tags: ['Neurocirugía', 'Neurocrítico'] },
  { id: 'pat-trm', parentId: 'sis-neuro-cx', title: 'Trauma Raquimedular (TRM) y Shock Neurogénico', icon: '📄', tags: ['Neurocirugía', 'Trauma'] },
  { id: 'pat-postop-ncx', parentId: 'sis-neuro-cx', title: 'Postoperatorio Neuroquirúrgico y Craniectomía Descompresiva', icon: '📄', tags: ['Neurocirugía'] },

  // 4.2 CARDIOVASCULAR Y HEMODINAMIA
  {
    id: 'sis-cardio',
    parentId: 'sec-sistemas',
    title: 'Cardiovascular y Hemodinamia',
    icon: '❤️',
    kind: 'section',
    expanded: false,
    tags: ['Cardiovascular']
  },
  {
    id: 'pat-shock',
    parentId: 'sis-cardio',
    title: 'Enfoque del Shock (Distributivo, Cardiogénico, Hipovolémico, Obstructivo)',
    icon: '📄',
    tags: ['Cardiovascular', 'Hemodinamia'],
    contentHtml: `
<div class="callout callout-warn"><strong>🚨 Definición Operativa:</strong> Falla circulatoria aguda con disoxia celular (hiperlactatemia, hipoperfusión tisular: llene capilar prolongado, mottling, oliguria, alteración de conciencia).</div>
<h2>Perfil Hemodinámico Diferencial</h2>
<table>
  <thead>
    <tr><th>Tipo de Shock</th><th>Gasto Cardíaco</th><th>RVS</th><th>PVC / PCP</th><th>SvcO₂</th><th>POCUS característico</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Hipovolémico</strong></td><td>↓</td><td>↑</td><td>↓</td><td>↓</td><td>VI hiperdinámico ("kissing walls"), VCI colapsable</td></tr>
    <tr><td><strong>Cardiogénico</strong></td><td>↓↓</td><td>↑</td><td>↑↑</td><td>↓↓</td><td>FEVI severamente deprimida, líneas B pulmonares, VCI pletórica</td></tr>
    <tr><td><strong>Distributivo (Séptico)</strong></td><td>↑ / N / ↓</td><td>↓↓</td><td>↓ / N</td><td>N / ↑</td><td>Hiperdinámico (o miocardiopatía séptica), vasodilatación</td></tr>
    <tr><td><strong>Obstructivo</strong></td><td>↓↓</td><td>↑</td><td>↑↑ (VD)</td><td>↓↓</td><td>Derrame con colapso AD/VD, signo D en TEP, ausencia sliding en neumotórax</td></tr>
  </tbody>
</table>
<h2>Metas de Reanimación Guiadas por Perfusión</h2>
<ul>
  <li>PAM ≥ 65 mmHg (individualizar en HTA crónica o HIC).</li>
  <li>Normalización del tiempo de llene capilar (ANDROMEDA-SHOCK) y aclaramiento de lactato.</li>
  <li>Evaluar siempre <strong>respuesta a fluidos</strong> antes de administrar bolos repetidos.</li>
</ul>
`
  },
  { id: 'pat-sca', parentId: 'sis-cardio', title: 'Síndrome Coronario Agudo (IAM c/s SDST) y Complicaciones Mecánicas', icon: '📄', tags: ['Cardiovascular'] },
  { id: 'pat-ica', parentId: 'sis-cardio', title: 'Insuficiencia Cardíaca Aguda y Edema Pulmonar Cardiogénico', icon: '📄', tags: ['Cardiovascular'] },
  { id: 'pat-arritmias', parentId: 'sis-cardio', title: 'Arritmias Graves en UCI (FA RVR, TV/FV, Bloqueos y Marcapasos)', icon: '📄', tags: ['Cardiovascular'] },
  { id: 'pat-aorta', parentId: 'sis-cardio', title: 'Emergencias Hipertensivas y Síndrome Aórtico Agudo', icon: '📄', tags: ['Cardiovascular'] },
  { id: 'pat-tep', parentId: 'sis-cardio', title: 'TEP Masivo/Submasivo, Hipertensión Pulmonar y Falla de VD', icon: '📄', tags: ['Cardiovascular', 'Respiratorio'] },
  { id: 'pat-taponamiento', parentId: 'sis-cardio', title: 'Taponamiento Cardíaco y Enfermedades del Pericardio', icon: '📄', tags: ['Cardiovascular'] },
  { id: 'pat-pcr', parentId: 'sis-cardio', title: 'Paro Cardiorrespiratorio (PCR) y Cuidados Post-Reanimación', icon: '📄', tags: ['Cardiovascular', 'Neurocrítico'] },
  { id: 'pat-ecmova', parentId: 'sis-cardio', title: 'Soporte Circulatorio Mecánico (BIAC, Impella, ECMO VA)', icon: '📄', tags: ['Cardiovascular'] },
  { id: 'pat-postop-cardio', parentId: 'sis-cardio', title: 'Postoperatorio de Cirugía Cardíaca', icon: '📄', tags: ['Cardiovascular'] },

  // 4.3 RESPIRATORIO, VÍA AÉREA Y VENTILACIÓN MECÁNICA
  {
    id: 'sis-resp',
    parentId: 'sec-sistemas',
    title: 'Respiratorio, Vía Aérea y Ventilación',
    icon: '🫁',
    kind: 'section',
    expanded: false,
    tags: ['Respiratorio']
  },
  { id: 'pat-via-aerea', parentId: 'sis-resp', title: 'Manejo Avanzado de Vía Aérea en el Crítico (Fisiológicamente Difícil)', icon: '📄', tags: ['Respiratorio'] },
  { id: 'pat-sdra', parentId: 'sis-resp', title: 'SDRA: Ventilación Protectora, Prono, Bloqueo NM y ECMO VV', icon: '📄', tags: ['Respiratorio', 'Ventilación'] },
  { id: 'pat-epoc-asma', parentId: 'sis-resp', title: 'EPOC Exacerbado Grave y Status Asthmaticus (Auto-PEEP)', icon: '📄', tags: ['Respiratorio', 'Ventilación'] },
  { id: 'pat-neumonia', parentId: 'sis-resp', title: 'Neumonía Grave (NAC / NAVM) y Neumonía por Aspiración', icon: '📄', tags: ['Respiratorio', 'Infectología'] },
  { id: 'pat-pleura', parentId: 'sis-resp', title: 'Neumotórax a Tensión, Derrame Pleural y Hemoptisis Masiva', icon: '📄', tags: ['Respiratorio'] },
  { id: 'pat-vmni-cnaf', parentId: 'sis-resp', title: 'CNAF y Ventilación Mecánica No Invasiva (VMNI)', icon: '📄', tags: ['Respiratorio'] },
  { id: 'pat-weaning', parentId: 'sis-resp', title: 'Destete (Weaning) Difícil, Asincronías y Traqueostomía', icon: '📄', tags: ['Respiratorio', 'Ventilación'] },

  // 4.4 ENDOCRINOLOGÍA Y METABÓLICO
  {
    id: 'sis-endo-metab',
    parentId: 'sec-sistemas',
    title: 'Endocrinología y Metabólico',
    icon: '⚗️',
    kind: 'section',
    expanded: false,
    tags: ['Endocrino', 'Metabólico']
  },
  { id: 'pat-cad-ehh', parentId: 'sis-endo-metab', title: 'Cetoacidosis Diabética (CAD) y Estado Hiperosmolar (EHH)', icon: '📄', tags: ['Endocrino', 'Metabólico'] },
  { id: 'pat-glucemia', parentId: 'sis-endo-metab', title: 'Control Glucémico en UCI e Hipoglucemia Grave', icon: '📄', tags: ['Endocrino'] },
  { id: 'pat-suprarrenal', parentId: 'sis-endo-metab', title: 'Insuficiencia Suprarrenal Aguda y CIRCI', icon: '📄', tags: ['Endocrino'] },
  { id: 'pat-tiroides', parentId: 'sis-endo-metab', title: 'Tormenta Tiroidea y Coma Mixedematoso', icon: '📄', tags: ['Endocrino'] },
  { id: 'pat-sodio', parentId: 'sis-endo-metab', title: 'Trastornos del Sodio (Hiponatremia Grave / Hipernatremia / DI)', icon: '📄', tags: ['Metabólico', 'Renal'] },
  { id: 'pat-electrolitos', parentId: 'sis-endo-metab', title: 'Trastornos del Potasio, Calcio, Fósforo y Magnesio', icon: '📄', tags: ['Metabólico'] },
  { id: 'pat-acidobase-clin', parentId: 'sis-endo-metab', title: 'Acidosis Metabólica (AG↑ / AG Normal), Alcalosis y Mixtos', icon: '📄', tags: ['Metabólico', 'Ácido-Base'] },
  { id: 'pat-realimentacion', parentId: 'sis-endo-metab', title: 'Síndrome de Realimentación y Déficits Vitamínicos (Tiamina)', icon: '📄', tags: ['Metabólico', 'GI'] },

  // 4.5 GASTROINTESTINAL, HEPÁTICO Y NUTRICIÓN
  {
    id: 'sis-gi',
    parentId: 'sec-sistemas',
    title: 'Gastrointestinal, Hepático y Nutrición',
    icon: '🧬',
    kind: 'section',
    expanded: false,
    tags: ['GI', 'Hepático', 'Nutrición']
  },
  { id: 'pat-hd', parentId: 'sis-gi', title: 'Hemorragia Digestiva Alta (Variceal / No Variceal) y Baja Grave', icon: '📄', tags: ['GI'] },
  { id: 'pat-pancreatitis', parentId: 'sis-gi', title: 'Pancreatitis Aguda Grave y Síndrome Compartimental Abdominal', icon: '📄', tags: ['GI'] },
  { id: 'pat-fha', parentId: 'sis-gi', title: 'Falla Hepática Aguda (FHA) y Acute-on-Chronic Liver Failure (ACLF)', icon: '📄', tags: ['GI', 'Hepático'] },
  { id: 'pat-cirrosis', parentId: 'sis-gi', title: 'Encefalopatía Hepática, Síndrome Hepatorrenal y PBE', icon: '📄', tags: ['GI', 'Hepático'] },
  { id: 'pat-isquemia-mes', parentId: 'sis-gi', title: 'Isquemia Mesentérica Aguda y Abdomen Agudo Quirúrgico en UCI', icon: '📄', tags: ['GI'] },
  { id: 'pat-cdiff', parentId: 'sis-gi', title: 'Colitis Fulminante por C. difficile y Megacolon Tóxico', icon: '📄', tags: ['GI', 'Infectología'] },
  { id: 'pat-nutricion', parentId: 'sis-gi', title: 'Nutrición Enteral y Parenteral en el Paciente Crítico', icon: '📄', tags: ['GI', 'Nutrición'] },

  // 4.6 RENAL Y TRR
  {
    id: 'sis-renal',
    parentId: 'sec-sistemas',
    title: 'Renal y Terapias de Reemplazo (TRR)',
    icon: '💧',
    kind: 'section',
    expanded: false,
    tags: ['Renal']
  },
  { id: 'pat-ira', parentId: 'sis-renal', title: 'Injuria Renal Aguda (IRA / KDIGO) y Fenotipos', icon: '📄', tags: ['Renal'] },
  { id: 'pat-trrc', parentId: 'sis-renal', title: 'TRRC (CVVH, CVVHD, CVVHDF), SLED y Hemodiálisis Intermitente', icon: '📄', tags: ['Renal'] },
  { id: 'pat-citrato', parentId: 'sis-renal', title: 'Anticoagulación Regional con Citrato y Ajuste de Fármacos en TRR', icon: '📄', tags: ['Renal'] },
  { id: 'pat-rabdo', parentId: 'sis-renal', title: 'Rabdomiólisis y Síndrome de Lisis Tumoral', icon: '📄', tags: ['Renal', 'Metabólico'] },

  // 4.7 INFECTOLOGÍA, SEPSIS Y ANTIMICROBIANOS
  {
    id: 'sis-infecto',
    parentId: 'sec-sistemas',
    title: 'Infectología, Sepsis y Antimicrobianos',
    icon: '🦠',
    kind: 'section',
    expanded: false,
    tags: ['Infectología', 'Sepsis']
  },
  { id: 'pat-sepsis', parentId: 'sis-infecto', title: 'Sepsis y Shock Séptico (Sepsis-3 y Guías Surviving Sepsis)', icon: '📄', tags: ['Infectología', 'Sepsis'] },
  { id: 'pat-brc', parentId: 'sis-infecto', title: 'Infecciones Asociadas a Dispositivos (BRC, ITU-CUP, NAVM)', icon: '📄', tags: ['Infectología'] },
  { id: 'pat-endocarditis', parentId: 'sis-infecto', title: 'Endocarditis Infecciosa Grave e Infecciones Necrotizantes', icon: '📄', tags: ['Infectología'] },
  { id: 'pat-hongos', parentId: 'sis-infecto', title: 'Infecciones Fúngicas Invasoras y Paciente Inmunocomprometido', icon: '📄', tags: ['Infectología'] },
  { id: 'pat-pkpd', parentId: 'sis-infecto', title: 'PK/PD de Antimicrobianos, Multirresistencia y Stewardship', icon: '📄', tags: ['Infectología'] },

  // 4.8 HEMATOLOGÍA Y COAGULACIÓN
  {
    id: 'sis-hemato',
    parentId: 'sec-sistemas',
    title: 'Hematología, Coagulación y Transfusión',
    icon: '🩸',
    kind: 'section',
    expanded: false,
    tags: ['Hematología']
  },
  { id: 'pat-cid', parentId: 'sis-hemato', title: 'CID y Coagulopatía Inducida por Trauma', icon: '📄', tags: ['Hematología'] },
  { id: 'pat-plaquetas', parentId: 'sis-hemato', title: 'Trombocitopenia en UCI (HIT, PTT, SHU, Sepsis)', icon: '📄', tags: ['Hematología'] },
  { id: 'pat-hemorragia', parentId: 'sis-hemato', title: 'Hemorragia Masiva, Protocolo Transfusional y ROTEM/TEG', icon: '📄', tags: ['Hematología', 'Trauma'] },
  { id: 'pat-reversion', parentId: 'sis-hemato', title: 'Reversión de Anticoagulantes (DOACs, Warfarina) y Profilaxis ETV', icon: '📄', tags: ['Hematología'] },

  // 4.9 TRAUMA, TOXICOLOGÍA, OBSTÉTRICO, PROCEDIMIENTOS Y ÉTICA
  {
    id: 'sis-especiales',
    parentId: 'sec-sistemas',
    title: 'Trauma · Toxicología · Obstétrico · Procedimientos · Ética',
    icon: '🚑',
    kind: 'section',
    expanded: false,
    tags: ['Trauma', 'Toxicología', 'Procedimientos']
  },
  { id: 'pat-politrauma', parentId: 'sis-especiales', title: 'Politrauma Grave y Reanimación con Control de Daños', icon: '📄', tags: ['Trauma'] },
  { id: 'pat-quemado', parentId: 'sis-especiales', title: 'Gran Quemado y Lesión Inhalatoria', icon: '📄', tags: ['Trauma'] },
  { id: 'pat-toxico', parentId: 'sis-especiales', title: 'Intoxicaciones Críticas, Toxíndromes y Antídotos', icon: '📄', tags: ['Toxicología'] },
  { id: 'pat-obstetrico', parentId: 'sis-especiales', title: 'Paciente Obstétrica Crítica (Preeclampsia/Eclampsia, HELLP, HPP)', icon: '📄', tags: ['Obstétrico'] },
  { id: 'pat-ambiental', parentId: 'sis-especiales', title: 'Emergencias Ambientales (Hipotermia, Golpe de Calor, Ahogamiento)', icon: '📄', tags: ['Ambiental'] },
  { id: 'pat-sedacion', parentId: 'sis-especiales', title: 'Analgosedación, Bloqueo Neuromuscular y Abstinencia', icon: '📄', tags: ['Farmacología'] },
  { id: 'pat-procedimientos', parentId: 'sis-especiales', title: 'Procedimientos Invasivos UCI (CVC, LA, Swan-Ganz, Pleural, TQT)', icon: '📄', tags: ['Procedimientos'] },
  { id: 'pat-etica', parentId: 'sis-especiales', title: 'Bioética, LET, Comunicación con Familias y Cuidados Paliativos', icon: '📄', tags: ['Bioética'] },

  // =========================================================================
  // 5. PROYECTOS DE SIMULACIÓN INTERACTIVA
  // =========================================================================
  {
    id: 'sec-simulacion',
    parentId: null,
    title: 'Proyectos de Simulación',
    icon: '🎛️',
    kind: 'section',
    expanded: true,
    tags: ['Simulación']
  },
  {
    id: 'sim-ventilacion',
    parentId: 'sec-simulacion',
    title: 'Simulador de Ventilación Mecánica',
    icon: '🫁',
    kind: 'simulation_ventilator',
    tags: ['Simulación', 'Ventilación', 'Respiratorio'],
    contentHtml: `
<p>Ajusta parámetros ventilatorios y fisiología pulmonar (compliance/resistencia) en tiempo real para observar curvas de Presión, Flujo y Volumen, Driving Pressure, Auto-PEEP y Mechanical Power. Agrega debajo tus notas de casos clínicos simulados.</p>
`
  },
  {
    id: 'sim-ecocorazon',
    parentId: 'sec-simulacion',
    title: 'Simulador Ecocorazón / POCUS Crítico',
    icon: '🫀',
    kind: 'simulation_echo',
    tags: ['Simulación', 'POCUS', 'Cardiovascular'],
    contentHtml: `
<p>Explora ventanas ecocardiográficas críticas (PLAX, PSAX, A4C, Subcostal/VCI), modifica FEVI, dilatación de VD, derrame pericárdico y colapsabilidad de VCI para entrenar reconocimiento rápido en la UCI.</p>
`
  },
  {
    id: 'sim-hemo',
    parentId: 'sec-simulacion',
    title: 'Simulador Hemodinámico y Vasoactivos',
    icon: '📈',
    kind: 'simulation_hemo',
    tags: ['Simulación', 'Hemodinamia', 'Cardiovascular'],
    contentHtml: `
<p>Titula fluidos, Noradrenalina, Vasopresina y Dobutamina sobre distintos fenotipos de shock para ver el impacto instantáneo en PAM, RVS, Gasto Cardíaco, VPP y ondas de monitor multiparámetro.</p>
`
  },
  {
    id: 'sim-acidobase',
    parentId: 'sec-simulacion',
    title: 'Simulador Ácido-Base (Henderson + Stewart)',
    icon: '⚗️',
    kind: 'simulation_acidbase',
    tags: ['Simulación', 'Ácido-Base', 'Metabólico'],
    contentHtml: `
<p>Introduce gases arteriales y electrolitos para interpretar automáticamente trastornos primarios, compensaciones esperadas, Anión Gap corregido por albúmina, Delta-Delta y SID de Stewart.</p>
`
  },

  // =========================================================================
  // 6. ANATOMÍA Y MODELOS 3D INTERACTIVOS
  // =========================================================================
  {
    id: 'sec-anatomia3d',
    parentId: null,
    title: 'Anatomía · Modelos 3D',
    icon: '🧊',
    kind: 'section',
    expanded: true,
    tags: ['Anatomía 3D']
  },
  {
    id: 'anat-corazon',
    parentId: 'sec-anatomia3d',
    title: 'Corazón, Cámaras y Grandes Vasos 3D',
    icon: '🫀',
    kind: 'anatomy_3d',
    anatomyModel: 'heart',
    tags: ['Anatomía 3D', 'Cardiovascular'],
    contentHtml: `<p>Rota libremente con mouse, dedo o S Pen. Haz clic en las estructuras anatómicas para resaltar su correlación clínica en UCI y ecocardiografía.</p>`
  },
  {
    id: 'anat-encefalo',
    parentId: 'sec-anatomia3d',
    title: 'Encéfalo, Ventrículos y Polígono de Willis 3D',
    icon: '🧠',
    kind: 'anatomy_3d',
    anatomyModel: 'brain',
    tags: ['Anatomía 3D', 'Neurocrítico'],
    contentHtml: `<p>Modelo interactivo para correlacionar anatomía neurovascular, localización de aneurismas en HSA, drenaje ventricular (DVE) y síndromes de herniación.</p>`
  },
  {
    id: 'anat-pulmon',
    parentId: 'sec-anatomia3d',
    title: 'Árbol Traqueobronquial y Pulmones 3D',
    icon: '🫁',
    kind: 'anatomy_3d',
    anatomyModel: 'lungs',
    tags: ['Anatomía 3D', 'Respiratorio'],
    contentHtml: `<p>Visualiza tráquea, carina, bronquios principales/lobares y dinámica respiratoria bilateral aplicada a intubación, broncoscopía y ventilación protectora.</p>`
  },
  {
    id: 'anat-accesos',
    parentId: 'sec-anatomia3d',
    title: 'Accesos Vasculares Cervicales y Torácicos 3D',
    icon: '💉',
    kind: 'anatomy_3d',
    anatomyModel: 'vessels',
    tags: ['Anatomía 3D', 'Procedimientos'],
    contentHtml: `<p>Relaciones anatómicas tridimensionales de vena yugular interna, arteria carótida, vena subclavia y cúpula pleural para punción venosa central guiada por ultrasonido.</p>`
  }
];

export function buildInitialPages(): PageNode[] {
  const siblingCount: Record<string, number> = {};
  return SEEDS.map((s) => {
    const key = s.parentId ?? '__root__';
    const order = siblingCount[key] ?? 0;
    siblingCount[key] = order + 1;
    const kind: PageKind = s.kind ?? 'document';
    return {
      id: s.id,
      parentId: s.parentId,
      title: s.title,
      icon: s.icon,
      kind,
      order,
      ticked: Boolean(s.ticked),
      expanded: s.expanded ?? false,
      coverColor: s.coverColor,
      status: kind === 'section' ? undefined : 'por_estudiar',
      tags: s.tags ?? [],
      linkedPageIds: [],
      sessionDate: s.sessionDate,
      speaker: s.speaker,
      scheduleLabel: s.scheduleLabel,
      anatomyModel: s.anatomyModel,
      contentHtml:
        s.contentHtml ??
        (kind === 'section'
          ? `<div class="callout callout-info"><strong>${s.icon} ${s.title}</strong> — Índice maestro de esta sección. Selecciona cualquier subcapítulo en la barra izquierda o agrega nuevos temas con el botón <strong>+</strong>.</div>`
          : defaultHtml(s.title, s.icon)),
      fontFamily: 'Inter',
      createdAt: now,
      updatedAt: now
    };
  });
}
