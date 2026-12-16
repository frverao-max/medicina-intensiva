# 03. Ingeniería Inversa — UpToDate

## 1. Filosofía Editorial y Ergonomía Clínica (CDSS)
UpToDate (`uptodate.com`) es el referente mundial de **confiabilidad visual y baja fricción cognitiva** en medicina basada en evidencia. Su diseño deliberadamente sobrio evita distracciones y prioriza **confianza, trazabilidad y velocidad de localización**.

---

## 2. Patrones Clave de Diseño y Estructura

### A. Layout Editorial de 3 Niveles de Lectura
1. **Topic Outline (Columna izquierda fija del tema):**
   - Muestra el mapa completo del artículo (`Introduction`, `Clinical Manifestations`, `Diagnosis`, `Treatment`, `Summary and Recommendations`, `References`).
   - Permite saltar directo a **Treatment** o **Summary & Recommendations** en 1 clic sin hacer scroll infinito.
2. **Pestaña `Graphics` (Galería unificada del capítulo):**
   - Extrae automáticamente **todas las tablas, algoritmos, radiografías, ECGs y figuras** del capítulo en una lista lateral clickable.
   - En la UCI, el 60% de las veces el médico solo quiere volver a ver *esa tabla de dosis* o *ese algoritmo* sin releer 4.000 palabras.
3. **Metadatos de vigencia arriba del título:**
   - Fecha exacta de *Last Updated* / *Literature Review Current Through*. Esto da confianza inmediata al lector sobre si el apunte incorpora las guías más recientes.

### B. Recomendaciones Graduadas (`Grade 1A` / `1B` / `2C`)
- En el bloque **Summary and Recommendations**, cada conducta concreta lleva un indicador visual de fuerza de recomendación y calidad de evidencia:
  - `1A / 1B` → Recomendación fuerte (*"Recomendamos"*).
  - `2B / 2C` → Sugerencia débil o individualizada (*"Sugerimos"*).

### C. Feed `What's New` y `Practice Changing UpDates`
- Es exactamente la URL que compartiste (`whats-new-in-emergency-medicine`): un registro cronológico de **novedades que cambian la conducta clínica**, filtrado por especialidad y vinculado al capítulo correspondiente.

---

## 3. Cómo Traducimos Esto a Tu Subespecialidad UCI
- **Conexión directa con tus `Clases de los Jueves · JOURNAL`:**
  - Cada vez que analizas un ensayo clínico (ej. *ANDROMEDA-SHOCK 2*, *CLOVERS*, *RECOVERY*, *TEAM*) en tu Journal Club de los jueves, puedes activar el switch **`★ Practice Changing`** y vincularlo a 1 o más capítulos de **Problemas por Sistemas**.
  - Automáticamente aparece:
    1. En una vista global **"What's New / Cambios de Práctica UCI"** ordenada por fecha y sistema.
    2. Como un banner actualizado arriba del capítulo afectado (ej. en *Sepsis y Shock Séptico*).
- **Galería automática `Gráficos y Tablas` en el Inspector derecho:**
  - Extrae al vuelo todas las tablas, imágenes adjuntas y trazos/diagramas S Pen de la página actual para consultarlos en 1 clic.
- **Bloques de Evidencia Graduada (`1A`, `1B`, `2B`, `2C`, `Staff/Local`)** dentro del editor.
