# Medicina Intensiva — Subespecialidad UCI

Workspace clínico y libro vivo para la **Subespecialidad de Medicina Intensiva**, diseñado para médico de urgencia en formación (ecosistema Samsung / S Pen + escritorio).

## Características Principales

- **Barra lateral izquierda fija con libertad absoluta:**
  - Desglose infinito por capítulos, subíndices y patologías.
  - Selección con **tick (`✓`)** que abre y fija múltiples temas como pestañas activas en el panel derecho.
  - Crear nuevas secciones raíz, subpáginas, renombrar, duplicar, reordenar y eliminar libremente.
- **Actividad Académica y Pasadas (Año → Mes → Día):**
  - Clases de las 12:00 pm
  - Clases de los martes 16:00
  - Clases de los jueves · JOURNAL (con plantilla de lectura crítica PICO)
  - Clases de los sábados
  - Pasadas clínicas diarias (con plantilla estructurada A–H / FAST-HUG)
- **Currículo completo pre-cargado (100% editable):**
  - Fisiología aplicada a UCI (capítulos estilo libro)
  - Problemas por sistemas: Neurología / Neurocrítico / Neurocirugía, Cardiovascular / Hemodinamia, Respiratorio / Vía aérea / Ventilación, Endocrinología / Metabólico, GI / Hepático / Nutrición, Renal / TRR, Infectología / Sepsis, Hematología / Coagulación, Trauma / Toxicología / Obstétrico / Procedimientos / Bioética.
- **Panel derecho 99% Notion + 1% S Pen (Samsung):**
  - Editor enriquecido por bloques: tipografías, tamaños, colores, resaltados, tablas, checklists, callouts clínicos, desplegables, comandos `/`, plantillas rápidas e impresión/PDF.
  - **Cuaderno S Pen extenso** (Pointer Events, sensibilidad a presión, modo Rechazo de Palma, pluma, bolígrafo, lápiz, destacador, borrador por trazo, flechas/formas, papel rayado/cuadriculado/punteado/milimetrado ECG/oscuro, hoja extensible hacia abajo y exportación PNG).
  - **Vista Dividida** (Documento + S Pen lado a lado).
  - **Gestor de Adjuntos Multimedia** en IndexedDB: PDF (visor integrado), Word `.docx` (lectura directa), PowerPoint, Audios + **grabadora de voz en vivo**, Videos y fotos.
- **Proyectos de Simulación Interactiva:**
  - Ventilación Mecánica (curvas Presión/Flujo/Volumen en vivo, Pplat, Driving Pressure, Auto-PEEP, Mechanical Power).
  - Ecocorazón / POCUS Crítico (ventanas PLAX, PSAX, A4C, Subcostal/VCI con presets patológicos).
  - Hemodinamia y Drogas Vasoactivas (curvas de monitor multiparámetro + titulación en vivo).
  - Ácido-Base (Henderson-Hasselbalch + Stewart).
- **Anatomía 3D Interactiva (Three.js):**
  - Corazón y Grandes Vasos, Encéfalo / Ventrículos / Polígono de Willis, Árbol Traqueobronquial y Pulmones, Accesos Vasculares Centrales.

## Desarrollo Local

```bash
npm install
npm run dev
```

## Compilar Producción

```bash
npm run build
```
