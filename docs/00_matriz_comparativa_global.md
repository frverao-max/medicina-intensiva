# 00. Matriz Comparativa Global — Ingeniería Inversa de Plataformas Clínicas, Notas S Pen y Motores de Simulación

Esta matriz aplica el mismo rigor de ingeniería inversa de `ventilacion-mecanica-lab` al análisis de los **5 grandes ecosistemas de conocimiento clínico** (`EM:RAP / CorePendium`, `EMCrit`, `IBCC`, `UpToDate`, `ClinicalKey`) combinados con **`Notion`** y **`Samsung Notes / OneNote (S Pen)`**, para diseñar una plataforma de **Subespecialidad de Medicina Intensiva** con identidad propia (no genérica de IA) y preparada para evolucionar a **App Android/Samsung**.

> **Nota metodológica:** El análisis de plataformas de pago (`EM:RAP`, `UpToDate`, `ClinicalKey`) se realizó sobre su arquitectura pública, documentación oficial de interfaz, manuales clínicos y literatura de usabilidad HCI en sistemas de soporte a decisiones clínicas (CDSS), sin usar credenciales privadas.

---

## 1. Comparación Técnica y de UX Global (Ecosistemas de Conocimiento Clínico)

| Plataforma | Rol Principal en la UCI / Urgencia | Arquitectura de Página | Navegación y Búsqueda | Audio / Video / Multimedia | Herramientas Integradas | Evidencia y Actualizaciones | Diferenciador Único a Extraer |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. EM:RAP + CorePendium** | Formación continua + libro vivo de urgencia/agudos | Libro digital modular (`CorePendium`) + Feed de episodios (`EM:RAP`, `EMA`, `C3`, `LIFT`, `Daily Dose`) | Búsqueda global + búsqueda **intra-capítulo** + sidebar que resalta y hace scroll a la sección activa | **Reproductor de audio continuo persistente** + videos cortos (`1–3 min`) + galería de procedimientos/imágenes | **Calculadoras clínicas embebidas dentro del capítulo** + modo **100% offline** | Actualización mensual continua con revisión de 20 papers (`EMA`) | **Audio persistente sin cortes mientras navegas capítulos** + calculadoras en contexto + diseño *offline-first* real |
| **2. EMCrit (Blog + Podcast)** | Resucitación crítica y vanguardia en UCI | Artículo clínico + reproductor de audio arriba + *show notes* densas con diagramas y algoritmos | Categorías por tema crítico (Airway, Shock, Neuro, Vent, POCUS) + búsqueda rápida | Podcast integrado + videos de procedimientos + ECG/POCUS loops | Tarjetas de acción rápida en reanimación y protocolos descargables | Comentarios/discusión clínica continua post-publicación | **Enfoque 100% orientado a la cama del paciente crítico** + audio acoplado a apuntes con marcas de tiempo |
| **3. IBCC (Internet Book of Critical Care)** | Libro vivo de referencia rápida en UCI | **Anatomía estándar en cada capítulo:** `Rapid Reference` arriba → `TOC` → Diagnóstico → Manejo → **`Pitfalls`** → Podcast → Referencias | Tabla de contenidos por sistemas/patologías (`ibcc/toc`) + TOC interno fijo por capítulo | Podcast dedicado por capítulo (Josh Farkas & Adam Thomas) + esquemas visuales propios | Generador de **PDF personalizado** por capítulo | Actualización viva continua con fecha explícita | **Dualidad `Rapid Reference (30s)` vs. Tratado profundo** + bloque obligatorio de **`Pitfalls` (errores fatales en UCI)** |
| **4. UpToDate** | Soporte a decisiones clínicas (CDSS) basado en evidencia | Layout editorial sobrio de **3 zonas**: *Topic Outline* + texto de altísima legibilidad + caja **Summary & Recommendations** | Búsqueda predictiva con filtro Adulto/Pediátrico + pestaña **Graphics** (todas las tablas/figuras del tema juntas) | Galería unificada de figuras, algoritmos y tablas clicables con zoom | Calculadoras por especialidad + **base de fármacos e interacciones** | **Grados de evidencia (`1A`, `1B`, `2C`)** + feed **`What's New` / `Practice Changing UpDates`** | **Cero ruido decorativo**, galería de gráficos del capítulo, grados de evidencia y feed de **Cambios de Práctica** (ideal para conectar con tus Jueves JOURNAL) |
| **5. ClinicalKey (Elsevier)** | Biblioteca unificada (libros + journals + guías + docencia) | **Clinical Overviews** estructurados (`Key Points`, `Alarms & Symptoms`, `Diagnosis`, `Treatment`) + capítulos de tratados clásicos | Búsqueda facetada por tipo de recurso (Libro · Journal · Guía · Imagen · Video · Fármaco) | Videos de procedimientos + librería de imágenes + integración **Complete Anatomy 3D** | **Presentation Maker** (envía cualquier figura/tabla directo a diapositivas) + carpetas con etiquetas | Guías y journals indexados con fecha | **Búsqueda facetada por tipo de fuente** + **Presentation Maker** para armar tus clases de martes/sábados en minutos |
| **6. Notion** | Base de conocimiento personal 100% maleable | Bloques estructurados arrastrables + propiedades tipadas + subpáginas infinitas + bases de datos relacionales | Árbol infinito + `Ctrl+K` instantáneo + vínculos bidireccionales (`@mención` / backlinks) | Embebidos, PDF, audio, video, imágenes | Plantillas 1-clic, filtros, tablas, toggles, checklists | Historial de versiones | **Libertad absoluta para crear, anidar, renombrar, filtrar y cruzar datos** |
| **7. Samsung Notes / OneNote (S Pen)** | Escritura a mano libre, esquemas fisiológicos y anotación de PDFs | Lienzo vertical extenso/infinito con papeles (rayado, cuadriculado, punteado, ECG) + capas sobre PDF | Zoom suave + scroll con dedos y escritura exclusiva con lápiz (**Palm Rejection**) | Grabación de voz sincronizada con el trazo del lápiz | Sensibilidad a presión/inclinación, lazo, formas geométricas, borrador de trazo | Sincronización rápida en ecosistema Samsung | **Tinta vectorial de baja latencia (`perfect-freehand`) + anotación lado a lado o sobre PDF** |

---

## 2. Mapa de Cobertura de Capacidades — Objetivo de Nuestra Plataforma v2

| Capacidad / Patrón de Diseño | EM:RAP | EMCrit/IBCC | UpToDate | ClinicalKey | Notion | Samsung Notes | **Medicina Intensiva v2** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Modo Dual: Rapid Reference (30s) vs. Tratado** | ✅ | ✅ | ✅ | ✅ | — | — | **✅** |
| **Bloque fijo `Pitfalls / Trampas en UCI`** | — | ✅ | — | ✅ | — | — | **✅** |
| **Topic Outline flotante + Galería de Gráficos** | ✅ | ✅ | ✅ | — | — | — | **✅** |
| **Grados de evidencia (`1A / 2B`) + Feed `Practice Changing`** | — | — | ✅ | — | — | — | **✅ (conectado a Jueves JOURNAL)** |
| **Reproductor de audio global persistente + Timestamps** | ✅ | ✅ | — | — | — | ✅ | **✅ (clases 12:00 / martes / pasadas)** |
| **Calculadoras contextuales dentro del capítulo** | ✅ | — | ✅ | — | — | — | **✅** |
| **Colección para Exponer (`Presentation Maker`)** | — | — | — | ✅ | — | — | **✅ (para clases martes/sábados)** |
| **Libertad absoluta de árbol, bloques y propiedades** | — | — | — | — | ✅ | — | **✅ (TipTap / Block Engine)** |
| **Cuaderno S Pen extenso con Palm Rejection y papel ECG** | — | — | — | — | — | ✅ | **✅ (`perfect-freehand` + capas)** |
| **Simuladores UCI reales + Anatomía 3D glTF** | — | — | — | ✅ *(3D)* | — | — | **✅ (`ventilacion-mecanica-lab` + `ecocardio-studio` + Harvi + Z-Anatomy)** |
| **Offline-First en la UCI (PWA → App Android Capacitor)** | ✅ | ✅ | ✅ | — | Parcial | ✅ | **✅** |

---

## 3. Principio Rector contra el "Look Genérico de IA"

Lo que separa a **UpToDate**, **IBCC** y tu propio laboratorio **`estilo/` + `tipografia/`** de una app genérica hecha por IA no es "poner más botones", sino **4 decisiones de diseño clínico**:

1. **Color solo con semántica clínica:** el lienzo descansa en tonos papel/piedra de tu sistema (`parchment`, `rice_paper`, `linen`, `slate_teal`, `carbon`, `grafito_sketch`), reservando el color únicamente para **significado médico** (rojo = alarma/pitfall, azul petróleo = fisiología, ámbar = perla docente, verde jade = recomendación 1A / zona segura).
2. **Densidad graduada en 2 velocidades:**
   - **En la cama del paciente (30 s):** tarjeta *Rapid Reference* arriba (dosis, metas, pasos críticos, calculadora embebida).
   - **En estudio profundo (45 min):** tratado editorial con tipografía de alta legibilidad, *Topic Outline* a la derecha, vínculos a tus clases/journals y lienzo **S Pen** en vista dividida.
3. **Un solo sistema de 3 zonas sin desorden:**
   - Izquierda: Índice vivo (Clases / Pasadas / Fisiología / Sistemas / Simuladores / 3D).
   - Centro: Documento editorial o Vista Dividida con S Pen.
   - Derecha (plegable): **Inspector Clínico** (*Outline del capítulo*, *Gráficos/Tablas*, *Pitfalls*, *Calculadoras del tema*, *Clases/Journals vinculados*).
4. **Reutilización de tus propios motores de alta fidelidad:** en lugar de simuladores de juguete, integrar tus desarrollos validados en `frverao-max/ventilacion-mecanica-lab` (`APRV Paso a Paso`, `PB-980`, `Simulador v2.0`) y `frverao-max/ecocardio-studio`.
