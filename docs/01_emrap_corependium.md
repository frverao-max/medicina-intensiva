# 01. Ingeniería Inversa — EM:RAP y CorePendium

## 1. Filosofía del Ecosistema
EM:RAP (`emrap.org`) + **CorePendium** resuelven un problema clásico del médico de urgencia e intensivo: el conocimiento clínico no se consume solo leyendo texto denso, sino en **4 momentos distintos de la semana**:
1. **En el turno (2 minutos):** consulta ultrarrápida offline en *CorePendium* + calculadora clínica integrada.
2. **En el trayecto / gimnasio (20–40 min):** audio continuo de alta densidad (*EM:RAP*, *C3*, *EMA*, *Crunch Time*).
3. **En pausas cortas (1–3 min):** *Daily Dose* (micro-videos de una perla clínica concreta).
4. **En estudio profundo:** capítulos largos con multimedia (imágenes clínicas, ECG, videos de procedimientos) y búsqueda interna.

---

## 2. Anatomía de la Interfaz y Patrones Técnicos

### A. Reproductor de Audio Global Persistente
- El reproductor **no pertenece a una página individual**, sino al *shell* de la aplicación (barra inferior fija).
- Permite cambiar de capítulo, leer tablas o escribir apuntes **sin interrumpir el audio**.
- Controles obligatorios para medicina: velocidad (`1.0x`, `1.25x`, `1.5x`, `1.75x`, `2.0x`), salto `-15s / +30s`, capítulos/timestamps dentro del episodio y memoria de última posición escuchada.

### B. Navegación de CorePendium (Libro Vivo)
- **Resaltado sincronizado (ScrollSpy):** al abrir el índice lateral del capítulo, la app hace scroll automático hasta la subsección exacta que estás leyendo y la resalta.
- **Búsqueda intra-capítulo (`Ctrl+F` clínico):** salta entre coincidencias dentro de capítulos extensos sin perder el contexto.
- **Calculadoras embebidas en el tema:** ejemplos reales de CorePendium (*Déficit de Agua Libre*, *Agua Corporal Total*, *Conversión de Gotas*, *MME opioides*, *Criterios Cairo-Bishop*): la calculadora aparece **dentro del capítulo donde la necesitas**, no aislada en un menú olvidado.

### C. Arquitectura Offline-First
- CorePendium está diseñado para funcionar **"sin importar la conectividad"** (hospitales con zonas sin señal/Wi-Fi). El texto y calculadoras se almacenan localmente primero.

---

## 3. Qué Extraemos vs. Qué Mejoramos en Medicina Intensiva v2

| Elemento de EM:RAP / CorePendium | Cómo lo integramos en nuestra v2 | Mejora propia para tu Subespecialidad |
| :--- | :--- | :--- |
| Reproductor persistente global | Barra de audio fija inferior conectada a cualquier audio adjunto o grabado en **Clases 12:00 / Martes / Sábados / Pasadas** | Botón **`+ Marcar Perla [mm:ss]`** mientras grabas o escuchas para crear marcas de tiempo clicables dentro de tus apuntes |
| Calculadoras dentro del capítulo | Drawer de **Calculadoras Contextuales** vinculado a cada sistema (ej. Hipernatremia → Agua Libre; SDRA → PBW + Driving Pressure) | Permite guardar el resultado del cálculo directo en la nota de la pasada |
| Modo Offline | **PWA (Service Worker + IndexedDB)** para abrir todo en la UCI sin Wi-Fi | Totalmente gratuito y sin dependencias externas |
| Micro-perlas (`Daily Dose`) | Vista de **Perlas Rápidas** filtradas de todos tus capítulos y pasadas para repaso en 3 minutos | Se construye automáticamente con tus callouts `💡 Perla` |
