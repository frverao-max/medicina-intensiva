# 07. Esquema de Datos Definitivo (v2) y Procesos de Evolución a App

Este documento responde directamente a: **"necesito entender el formato, el esquema y los procesos para evolucionar esto a una App real"**.

---

## 1. El Esquema de Datos v2 (Independiente de la Interfaz)

Para que nunca pierdas un solo apunte aunque cambiemos el diseño visual o pasemos de Web a App Android, **toda tu información se modela en 5 colecciones limpias**:

```ts
// 1. NODO DEL ÁRBOL (estructura infinitamente editable)
interface KnowledgeNode {
  id: string;
  parentId: string | null;
  order: number;
  kind: 'section' | 'physiology' | 'pathology' | 'class_series' | 'class_session' | 'pasada' | 'journal' | 'simulator' | 'anatomy_3d';
  title: string;
  icon: string;
  ticked: boolean;                 // Abre y fija en barra superior derecha
  studyStatus: 'por_estudiar' | 'en_curso' | 'dominado';
  lastReviewedAt: number;          // Estilo UpToDate "Last Updated"
  tags: string[];
  linkedNodeIds: string[];         // Vínculos bidireccionales (Backlinks)
  practiceChanging?: boolean;      // Si es Journal Club -> alimenta feed "What's New"
  sessionMeta?: {
    date: string;                  // YYYY-MM-DD (agrupa automáticamente Año -> Mes -> Día)
    seriesId: string;              // clases-12 | martes-16 | jueves-journal | sabados | pasadas
    speaker?: string;
  };
}

// 2. DOCUMENTO CLÍNICO (híbrido IBCC + UpToDate + Notion)
interface ClinicalDocument {
  nodeId: string;
  rapidReference: {                // Tarjeta 30 segundos (IBCC / ClinicalKey Overview)
    urgentActions: string[];
    keyDoses: Array<{ drug: string; dose: string; route?: string; target?: string }>;
    redFlags: string[];
  };
  pitfalls: string[];              // Trampas frecuentes en UCI (IBCC)
  recommendations: Array<{         // Recomendaciones graduadas (UpToDate)
    grade: '1A' | '1B' | '2B' | '2C' | 'Local';
    text: string;
    sourceRef?: string;
  }>;
  blocksJson: unknown;             // AST estructurado TipTap/ProseMirror (100% portable)
  embeddedCalculators: string[];   // IDs de calculadoras contextuales (CorePendium)
  updatedAt: number;
}

// 3. CUADERNO VECTORIAL S PEN (Samsung Notes / OneNote)
interface SPenNotebook {
  nodeId: string;
  paperStyle: 'parchment' | 'lined' | 'grid' | 'dotted' | 'ecg' | 'dark';
  pages: Array<{
    pageIndex: number;
    width: number;
    height: number;
    backgroundAssetId?: string;    // Opcional: anotar encima de un PDF o imagen clínica
    strokes: Array<{
      id: string;
      tool: 'fountain' | 'ballpoint' | 'pencil' | 'highlighter' | 'shape';
      color: string;
      size: number;
      points: Array<[number, number, number]>; // [x, y, pressure] comprimido
    }>;
  }>;
  updatedAt: number;
}

// 4. ACTIVOS MULTIMEDIA (PDF, Word, PPT, Audio + Timestamps, Video, Imágenes)
interface MediaAsset {
  id: string;
  nodeId: string;
  category: 'pdf' | 'word' | 'ppt' | 'audio' | 'video' | 'image';
  name: string;
  mimeType: string;
  size: number;
  bookmarks?: Array<{ timeSec: number; label: string }>; // Timestamps clicables estilo EMCrit
  inPresentationDeck?: boolean;    // Marcado para "Presentation Maker" (ClinicalKey)
  storageRef: string;              // Local: IndexedDB blobId | Nube: Cloud Storage path
  createdAt: number;
}

// 5. PREFERENCIAS DE IDENTIDAD VISUAL (importado de tu laboratorio estilo/ + tipografia/)
interface VisualThemeConfig {
  backgroundId: string;            // ej. parchment | rice_paper | linen | slate_teal | carbon | grafito_sketch
  paletteId: string;               // ej. petrol_amber | jade_ochre | ocean_copper | cypress_bronze
  inkStyle: 'warm' | 'pure' | 'chrome' | 'forest' | 'sepia';
  fontPreset: string;
  density: 'bedside' | 'editorial' | 'compact';
}
```

---

## 2. Los 4 Procesos de Evolución (de Página Web a App Instalable en tu Samsung)

### Proceso 1 — De Maqueta v1 a Plataforma Clínica Diferenciada v2 (Web)
1. **Sistema Visual Propio:** importar el motor de paletas y papeles curados de tu propio repositorio `ventilacion-mecanica-lab/estilo` (ej. *Parchment + Petrol Amber* de día, *Slate Teal / Carbon* de noche en turno UCI).
2. **Layout de 3 Zonas:** Árbol Izquierdo + Documento Central (`⚡ Rapid 30s` / `📘 Tratado` / `✍️ S Pen` / `◫ Dividido`) + **Inspector Derecho plegable** (*Topic Outline*, *Galería de Gráficos*, *Pitfalls*, *Calculadoras*, *Backlinks*).
3. **Audio Persistente Global:** barra inferior continua (estilo EM:RAP) con timestamps para tus clases 12:00 / martes / pasadas.
4. **Motores Reales:** TipTap (bloques), `perfect-freehand` (S Pen natural), tus laboratorios de `ventilacion-mecanica-lab` integrados y modelos `.glb` reales de Z-Anatomy.

### Proceso 2 — PWA Offline-First (App Instalable Sin Tienda)
- Agregar `vite-plugin-pwa` (genera `manifest.webmanifest` + `Service Worker` con caché de assets y modelos 3D).
- **Resultado inmediato en tu Galaxy Tab / celular:** instalable como app de pantalla completa que **abre y guarda todo sin conexión a internet** dentro de la UCI.

### Proceso 3 — Sincronización en la Nube y Compartir Selectivamente
- Se añade una **capa adaptadora de sincronización (`SyncAdapter`)** sin cambiar la interfaz:
  - **Escritura optimista local primero** (IndexedDB → latencia 0 ms).
  - **Sincronización automática en segundo plano** hacia **Firestore** (árbol, documentos, trazos S Pen) + **Cloud Storage** (PDFs, PPTs, audios, videos).
  - **Firebase Auth + Control de Acceso (ACL):** por defecto privado solo para ti; puedes compartir una carpeta específica (ej. *Clases de los jueves JOURNAL*) o todo el workspace con colegas por correo en modo `lector` o `editor`.

### Proceso 4 — App Android Nativa con Capacitor (`.apk` / Google Play Privado)
- Comandos reales del empaquetado (reutilizando **95% del mismo código React + TypeScript**):
  1. `npm install @capacitor/core @capacitor/cli @capacitor/android`
  2. `npx cap init "Medicina Intensiva" "cl.uci.medicinaintensiva" --web-dir dist`
  3. `npx cap add android && npm run build && npx cap sync android`
  4. Abrir en Android Studio → compilar `.apk` firmado para instalar directo en tu **Samsung Galaxy Tab** y compartir selectivamente con tus compañeros de subespecialidad (o distribuir vía prueba cerrada en Google Play).
- **Ventajas nativas extra en Android/Samsung:** grabación de audio en segundo plano (aunque apagues la pantalla en una clase), exportación directa a archivos locales, notificaciones de repaso espaciado y soporte completo de botones del S Pen.
