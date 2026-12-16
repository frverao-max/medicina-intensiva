# 04. Ingeniería Inversa — ClinicalKey (Elsevier)

## 1. Filosofía del Ecosistema
ClinicalKey (`clinicalkey.com`) combina **dos velocidades de información** que normalmente están separadas:
1. **Respuestas rápidas al lado del paciente (`Clinical Overviews`):** resúmenes estructurados orientados a acción (`Key Points`, `Urgent Action`, `Alarms & Symptoms`, `Diagnosis`, `Treatment`).
2. **Profundidad académica y docencia:** acceso unificado a libros clásicos de referencia, journals completos, guías clínicas, videos de procedimientos, librería de imágenes y **Complete Anatomy 3D**.

---

## 2. Patrones de UX de Alto Valor

### A. Búsqueda Unificada con Facetas por Tipo de Fuente
Cuando buscas un término (ej. *"Shock cardiogénico"*), ClinicalKey no devuelve una lista plana, sino resultados filtrables por **tipo de contenido**:
- *Clinical Overviews* (resumen ejecutivo)
- *Libros / Capítulos* (fisiopatología profunda)
- *Journals / Artículos* (evidencia reciente)
- *Guías clínicas*
- *Imágenes y Videos* (material visual listo para clase)
- *Fármacos*

### B. `Presentation Maker` (El Arma Secreta para Docencia y Clases)
- Cualquier imagen, diagrama, tabla o captura en ClinicalKey tiene un botón **`+ Agregar a Presentación`**.
- Al final de tu lectura, exportas toda esa selección con citas limpias directo a diapositivas (**PowerPoint / deck HTML**).
- Para un becado de Medicina Intensiva que prepara **Clases de los martes 16:00**, **Jueves JOURNAL** y **Clases de los sábados**, esta función ahorra horas cada semana.

### C. Organización con Etiquetas y Carpetas Guardadas (`Save Content & Apply a Tag`)
- Permite guardar fragmentos de distintos libros/artículos bajo un mismo tema de estudio o rotación.

---

## 3. Cómo Lo Adaptamos en Medicina Intensiva v2
1. **Búsqueda global facetada (`Ctrl+K`):** al buscar *"SDRA"* o *"Noradrenalina"*, podrás filtrar al instante entre:
   - `Todos` · `Capítulos` · `Clases` · `Pasadas` · `Journal Club` · `Adjuntos (PDF/PPT/Audio)` · `Notas S Pen` · `Simuladores / 3D`.
2. **Bandeja `"Armar Clase / Presentación"` (inspirada en Presentation Maker):**
   - Cada tabla, callout, imagen adjunta, captura de simulador o esquema **S Pen** tendrá un botón **`+ A Diapositivas`**.
   - Desde la bandeja podrás ordenar tus láminas y exportar una presentación lista (HTML/PDF o PPTX) para exponer en la UCI.
3. **Clinical Overview arriba de cada patología:** caja colapsable con `Key Points` + `Alarms / Banderas Rojas` antes del desarrollo extenso.
