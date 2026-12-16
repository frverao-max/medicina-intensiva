# 05. Ingeniería Inversa — Notion (99%) + Ecosistema Samsung S Pen (El 1% Diferencial)

## 1. Qué Hace Realmente a Notion Sentirse como Notion
Muchos clones superficiales fracasan porque usan un cuadro `contentEditable` básico en vez de un **modelo de documento por bloques**. Lo que define la experiencia real de Notion:

| Capacidad | Cómo funciona internamente en Notion | Tecnología Open-Source equivalente para nuestra v2 |
| :--- | :--- | :--- |
| **Bloques arrastrables y tipados** | Cada párrafo, título, tabla, toggle, callout o checklist es un nodo estructurado (AST JSON), no HTML suelto. | **`TipTap` (sobre `ProseMirror`)** o **`BlockNote`** |
| **Menú `/` contextual con búsqueda** | Al escribir `/tab` filtra al instante a `Tabla`; `/call` a `Callout`. | Extensión de sugerencias TipTap con filtro en vivo |
| **Propiedades tipadas por página** | Fecha, Docente, Sistema, Estado, `Practice Changing`, Vínculos a otras páginas. | Esquema tipado `PageProperties` en JSON |
| **Vínculos bidireccionales (`@mención` y Backlinks)** | Escribir `@SDRA` en una **Pasada** crea un enlace clicable y automáticamente aparece en el panel *Backlinks* del capítulo *SDRA*. | Índice invertido en memoria + IndexedDB |
| **Vistas múltiples sobre los mismos datos** | Tus clases y pasadas pueden verse como **Árbol (Año→Mes→Día)**, como **Tabla filtrable** o como **Calendario mensual**. | Motor de vistas sobre el mismo store `pages[]` |

---

## 2. Qué Hace a Samsung Notes / OneNote / WiseNote Irremplazables con S Pen
Un lienzo Canvas 2D básico se siente "rígido" y artificial con un **Samsung S Pen** (Galaxy Tab S-series, 120 Hz, 4.096 niveles de presión e inclinación). Para que se sienta nativo:

1. **Tinta vectorial con física de presión y velocidad (`perfect-freehand`):**
   - Calcula un polígono suave de ancho variable según `pressure`, velocidad de trazo y *taper* natural al inicio y fin de cada letra.
   - Al guardar trazos como vectores `(x, y, pressure)`, puedes hacer zoom al `400%` sin pixelación y un cuaderno de 10 páginas pesa apenas kilobytes.
2. **Coalesced + Predicted Pointer Events (`getCoalescedEvents` / `getPredictedEvents`):**
   - Aprovecha la tasa de muestreo real del S Pen en Android/Chrome y Samsung Internet para eliminar trazos poligonales en curvas rápidas (ej. al escribir rápido en la pasada).
3. **Palm Rejection real (Modo Solo S Pen):**
   - `pointerType === 'pen'` → dibuja con presión real.
   - `pointerType === 'touch'` → desplaza (`pan`) y hace `pinch-zoom` suave sobre la hoja, exactamente como Samsung Notes.
   - Botón lateral del S Pen (`e.buttons === 32` o `pointerType === 'eraser'`) → activa el **borrador de trazo al instante** sin tocar la barra de herramientas.
4. **Arquitectura por Capas (Layers) + Anotación sobre PDF / Imágenes:**
   - Capa 0: Papel (`parchment`, rayado, cuadriculado, punteado, **milimetrado ECG**, o **página de un PDF/imagen de fondo**).
   - Capa 1: Trazos S Pen guardados independientemente sobre ese fondo.
   - Permite estudiar un paper del **Jueves JOURNAL** o un **ECG / curva de ventilador** rayando encima con el S Pen.
5. **Hoja verdaderamente extensible / multipágina + Vista Dividida:**
   - Modo `Documento | S Pen` lado a lado para tablets Samsung en horizontal o modo **DeX**.
