export interface ClinicalTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  html: string;
}

export const CLINICAL_TEMPLATES: ClinicalTemplate[] = [
  {
    id: 'patologia',
    name: 'Ficha de Patología UCI',
    icon: '🩺',
    description: 'Estructura completa tipo tratado: fisiopatología, criterios, manejo inicial, soporte orgánico y perlas.',
    html: `
<h2>1. Definición y Epidemiología</h2>
<p>Resumen conceptual, clasificación actual y criterios diagnósticos internacionales.</p>
<div class="callout callout-info"><strong>📌 Punto clave fisiopatológico:</strong> Escribe aquí el mecanismo central que guía las decisiones en la cama del paciente.</div>
<h2>2. Fisiopatología Aplicada</h2>
<ul>
  <li>Mecanismo primario y cascada de daño orgánico.</li>
  <li>Interacciones cardiopulmonares / hemodinámicas relevantes.</li>
</ul>
<h2>3. Presentación Clínica y Diagnóstico</h2>
<table>
  <thead>
    <tr><th>Parámetro / Examen</th><th>Hallazgo esperado</th><th>Umbral de gravedad UCI</th></tr>
  </thead>
  <tbody>
    <tr><td>Clínica / Examen físico</td><td></td><td></td></tr>
    <tr><td>Laboratorio crítico</td><td></td><td></td></tr>
    <tr><td>Imágenes / POCUS</td><td></td><td></td></tr>
  </tbody>
</table>
<h2>4. Manejo en UCI (Paso a paso)</h2>
<ol>
  <li><strong>Estabilización inmediata (0–60 min):</strong> Vía aérea, ventilación, perfusión, control de foco.</li>
  <li><strong>Terapia específica dirigida:</strong> Fármacos, dosis de carga/mantención y metas fisiológicas.</li>
  <li><strong>Soporte multiorgánico y prevención de complicaciones:</strong> Sedación, profilaxis, nutrición, destete.</li>
</ol>
<div class="callout callout-warn"><strong>⚠️ Trampas frecuentes / Qué NO hacer:</strong> Errores clásicos en urgencia y UCI.</div>
<h2>5. Evidencia Clave y Perlas Docentes</h2>
<ul>
  <li>Estudios pivotales (RCTs / guías recientes):</li>
  <li>Perlas de pasada / comentarios del staff:</li>
</ul>
`
  },
  {
    id: 'pasada',
    name: 'Pasada de Visita UCI (A–H)',
    icon: '📋',
    description: 'Plantilla rápida para pasada clínica con checklist por sistemas, pendientes y aprendizajes del día.',
    html: `
<div class="callout callout-info"><strong>🏥 Resumen de Pasada:</strong> Fecha · Unidad / Cama (anonimizado) · Staff a cargo · Motivo de ingreso y días de UCI/VM.</div>
<h2>Problemas Activos</h2>
<ol>
  <li><strong>Problema principal:</strong> </li>
  <li><strong>Complicaciones / Secundarios:</strong> </li>
</ol>
<h2>Revisión Sistemática FAST-HUG / A–H</h2>
<table>
  <thead>
    <tr><th>Sistema</th><th>Estado actual / Monitoreo</th><th>Conducta / Ajustes del día</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>A/B · Respiratorio &amp; VM</strong></td><td>Modo, Vt, PEEP, FiO₂, Pplat, DP, PaFi</td><td></td></tr>
    <tr><td><strong>C · Hemodinamia</strong></td><td>PAM, FC, DVA (µg/kg/min), Lactato, Cap refill, POCUS</td><td></td></tr>
    <tr><td><strong>D · Neuro / Analgosedación</strong></td><td>RASS, CAM-UCI, BPS/CPOT, pupilas, PIC</td><td></td></tr>
    <tr><td><strong>E · Renal / Medio Interno</strong></td><td>Diuresis, balance 24h, Cr, Na/K/Cl, GSA</td><td></td></tr>
    <tr><td><strong>F · Infectología</strong></td><td>Fiebre, leucocitos/PCR/PCT, cultivos, ATB (día)</td><td></td></tr>
    <tr><td><strong>G · GI / Nutrición</strong></td><td>Vía, kcal/proteínas, deposiciones, PIA</td><td></td></tr>
    <tr><td><strong>H · Hemato / Profilaxis</strong></td><td>Hb, plaquetas, coagulación, TVP, úlcera estrés</td><td></td></tr>
  </tbody>
</table>
<h2>Pendientes y Procedimientos</h2>
<ul class="checklist">
  <li><input type="checkbox" /> Revisar cultivos / imágenes pendientes</li>
  <li><input type="checkbox" /> Ajustar dosis por función renal / TRR</li>
  <li><input type="checkbox" /> Comunicación con familia</li>
</ul>
<div class="callout callout-pearl"><strong>💡 Perlas docentes de la pasada:</strong> Anota aquí preguntas del staff, artículos citados y conceptos para revisar en la noche.</div>
`
  },
  {
    id: 'journal',
    name: 'Journal Club (Lectura Crítica PICO)',
    icon: '📰',
    description: 'Análisis estructurado de papers: PICO, diseño, validez interna, resultados y aplicabilidad en UCI.',
    html: `
<div class="callout callout-pearl"><strong>📄 Referencia del Artículo:</strong> Autores · Revista · Año · DOI / PMID · Presentador.</div>
<h2>1. Pregunta Clínica (PICO)</h2>
<table>
  <thead>
    <tr><th>Componente</th><th>Descripción en el estudio</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>P — Población</strong></td><td>Criterios de inclusión y exclusión clave</td></tr>
    <tr><td><strong>I — Intervención</strong></td><td>Protocolo exacto aplicado</td></tr>
    <tr><td><strong>C — Comparador</strong></td><td>Cuidado habitual / placebo / control activo</td></tr>
    <tr><td><strong>O — Outcome primario</strong></td><td>Desenlace primario y secundarios relevantes</td></tr>
  </tbody>
</table>
<h2>2. Metodología y Validez Interna</h2>
<ul>
  <li><strong>Diseño:</strong> Multicéntrico / aleatorizado / ciego / análisis por intención de tratar.</li>
  <li><strong>Cálculo muestral y poder estadístico:</strong></li>
  <li><strong>Sesgos o limitaciones detectadas:</strong></li>
</ul>
<h2>3. Resultados Principales</h2>
<p>Efecto absoluto (ARR/NNT), riesgo relativo / HR con IC 95%, p-valor y análisis de subgrupos.</p>
<h2>4. Aplicabilidad en nuestra UCI</h2>
<div class="callout callout-success"><strong>✅ Conclusión práctica:</strong> ¿Cambia nuestra conducta clínica mañana en la pasada? ¿En qué subgrupo sí y en cuál no?</div>
`
  },
  {
    id: 'clase',
    name: 'Apunte de Clase Académica',
    icon: '🎓',
    description: 'Estructura ágil para clases de 12:00, martes 16:00 y sábados, con objetivos, resumen y preguntas.',
    html: `
<div class="callout callout-info"><strong>🎓 Datos de la Clase:</strong> Tema · Docente · Fecha · Bloque horario · Adjunta PPT/PDF/Audio en la pestaña de Adjuntos.</div>
<h2>Objetivos de Aprendizaje</h2>
<ul>
  <li>Objetivo 1</li>
  <li>Objetivo 2</li>
</ul>
<h2>Desarrollo y Conceptos Centrales</h2>
<p>Escribe tus notas en vivo durante la exposición. Usa la pestaña <strong>Notas S Pen</strong> o la vista dividida si quieres dibujar esquemas o curvas con el lápiz.</p>
<h2>Algoritmo / Toma de Decisiones</h2>
<ol>
  <li>Paso inicial:</li>
  <li>Evaluación de respuesta:</li>
  <li>Terapia de rescate:</li>
</ol>
<div class="callout callout-pearl"><strong>💡 Preguntas para profundizar / Papers mencionados:</strong></div>
`
  },
  {
    id: 'fisiologia',
    name: 'Capítulo de Fisiología',
    icon: '🧬',
    description: 'Modelo tipo tratado: principios físicos, ecuaciones, curvas clave y correlación clínica en UCI.',
    html: `
<h2>Principios Fisiológicos Fundamentales</h2>
<p>Describe el fenómeno desde la base física y celular hasta la integración sistémica.</p>
<div class="callout callout-info"><strong>📐 Ecuaciones Clave:</strong> Agrega aquí las fórmulas fisiológicas y sus determinantes.</div>
<h2>Curvas y Relaciones Dinámicas</h2>
<p>Dibuja la curva en el lienzo <strong>S Pen</strong> (por ejemplo Frank-Starling, presión-volumen, disociación Hb-O₂ o Monro-Kellie) y vincula sus desplazamientos patológicos.</p>
<h2>Traducción a la Cama del Paciente Crítico</h2>
<ul>
  <li>¿Cómo cambia en shock, SDRA o injuria cerebral?</li>
  <li>¿Qué parámetro medimos en UCI para monitorizarlo?</li>
  <li>¿Cómo impactan nuestras intervenciones (PEEP, fluidos, DVA, sedación)?</li>
</ul>
`
  }
];
