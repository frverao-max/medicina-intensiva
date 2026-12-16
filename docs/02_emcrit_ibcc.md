# 02. Ingeniería Inversa — EMCrit e Internet Book of Critical Care (IBCC)

## 1. Por qué IBCC es el Estándar de Oro en Medicina Intensiva
El **Internet Book of Critical Care** (`emcrit.org/ibcc/toc/`, Josh Farkas) y **EMCrit** (Scott Weingart) lograron algo que los tratados tradicionales en papel nunca pudieron: **servir al mismo tiempo como algoritmo de resucitación a las 3:00 AM y como texto de estudio profundo de subespecialidad**.

---

## 2. Anatomía Exacta de un Capítulo del IBCC
Casi todos los capítulos del IBCC siguen una **arquitectura repetible que minimiza la carga cognitiva**:

1. **Bloque Superior — `CONTENTS` (TOC interno clickable):** lista jerárquica inmediata de todas las secciones del capítulo.
2. **Bloque de Acción Inmediata — `Rapid Reference`:** resumen comprimido (dosis exactas, vías, umbrales, algoritmos paso a paso) para tomar decisiones en < 30 segundos.
3. **Evaluación dirigida a lo crítico:**
   - Definiciones operativas y fenotipos (no paja histórica).
   - Causas organizadas por frecuencia/gravedad (mnemotecnias prácticas).
   - Examen físico dirigido (ej. en Coma: *Pupilas → Movimientos oculares → Reflejos de tronco → Patrón respiratorio → Respuesta motora*).
   - Exámenes e imágenes (qué pedir y qué hallazgo cambia la conducta).
4. **Manejo escalonado:** manejo de vía aérea → terapias emergentes inmediatas → soporte de órganos → terapias de rescate.
5. **Sección obligatoria — `Pitfalls` (Trampas / Errores Frecuentes):** probablemente la sección más valiosa para un urgenciólogo en transición a UCI; lista explícitamente lo que suele salir mal.
6. **Bloque Multimedia y Discusión:**
   - **Podcast del capítulo** acoplado directamente al texto.
   - **Preguntas / Discusión / Controversias** y actualización continua.
   - **Exportación a PDF limpio (o PDF personalizado)** del capítulo.

---

## 3. Esquema de Datos que Extraemos para Nuestro Libro Vivo

```json
{
  "rapidReference": {
    "urgentActions": ["Estabilizar vía aérea...", "Iniciar terapia dirigida..."],
    "keyDoses": [
      { "drug": "Noradrenalina", "dose": "0.05–1.0 µg/kg/min", "note": "Meta PAM ≥ 65 mmHg" }
    ],
    "targets": ["Pplat < 30 cmH₂O", "ΔP < 15 cmH₂O"]
  },
  "pitfalls": [
    "Retrasar terapia hiperosmolar esperando signos tardíos de herniación.",
    "Administrar bolos repetidos sin evaluar respuesta a volumen ni tolerancia de VD."
  ],
  "podcastOrClassAudioIds": ["att_audio_12pm_2026_12_16"]
}
```

---

## 4. Qué Mejoramos respecto a IBCC
- **IBCC no cubre ciencias básicas / fisiología de examen** (como señalan los becados de UCI, que deben complementar IBCC con *Deranged Physiology*). Nuestra plataforma integra **ambas mitades**: *Fisiología Aplicada (tipo tratado)* + *Problemas por Sistemas (tipo IBCC con Rapid Reference y Pitfalls)*, vinculadas entre sí.
- **Edición viva + S Pen:** en IBCC solo puedes leer; aquí puedes adaptar dosis y protocolos a los fármacos reales disponibles en tu hospital en Chile y dibujar esquemas propios al lado.
