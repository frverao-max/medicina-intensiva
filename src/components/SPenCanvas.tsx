import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Circle,
  Download,
  Eraser,
  Hand,
  Highlighter,
  Minus,
  Pen,
  PenTool,
  Pencil,
  Plus,
  Redo2,
  Square,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { loadInkForPage, saveInkForPage } from '../storage/db';
import type { InkNotebookData, InkPoint, InkStroke, InkTool, PaperBackground } from '../types/workspace';

interface SPenCanvasProps {
  pageId: string;
  pageTitle: string;
}

const DEFAULT_WIDTH = 880;
const DEFAULT_HEIGHT = 1400;

const COLOR_SWATCHES = [
  '#111827', // Negro clínico
  '#0f4c75', // Azul UCI
  '#dc2626', // Rojo arterial / alerta
  '#15803d', // Verde venoso / fisiología
  '#b45309', // Ámbar / perla
  '#7c3aed', // Violeta neuro
  '#facc15', // Amarillo destacador
  '#ffffff'  // Blanco (papel oscuro)
];

const PAPER_OPTIONS: { value: PaperBackground; label: string }[] = [
  { value: 'lined', label: 'Papel rayado' },
  { value: 'grid', label: 'Cuadriculado' },
  { value: 'dotted', label: 'Punteado' },
  { value: 'ecg', label: 'Milimetrado ECG' },
  { value: 'blank', label: 'Blanco liso' },
  { value: 'dark', label: 'Pizarra oscura' }
];

function drawBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bg: PaperBackground
) {
  ctx.save();
  if (bg === 'dark') {
    ctx.fillStyle = '#111822';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 36; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  ctx.fillStyle = bg === 'ecg' ? '#fff9f7' : '#ffffff';
  ctx.fillRect(0, 0, w, h);

  if (bg === 'lined') {
    ctx.strokeStyle = '#e5ebf2';
    ctx.lineWidth = 1;
    for (let y = 44; y < h; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Left notebook margin
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.24)';
    ctx.beginPath();
    ctx.moveTo(76, 0);
    ctx.lineTo(76, h);
    ctx.stroke();
  } else if (bg === 'grid') {
    ctx.strokeStyle = '#e8edf2';
    ctx.lineWidth = 1;
    for (let x = 28; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 28; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (bg === 'dotted') {
    ctx.fillStyle = '#cbd5e1';
    for (let x = 26; x < w; x += 26) {
      for (let y = 26; y < h; y += 26) {
        ctx.beginPath();
        ctx.arc(x, y, 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (bg === 'ecg') {
    // Small 1mm boxes (8px) + Large 5mm boxes (40px)
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.13)';
    ctx.lineWidth = 0.7;
    for (let x = 0; x < w; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.32)';
    ctx.lineWidth = 1.1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: InkStroke) {
  const pts = stroke.points;
  if (pts.length === 0) return;

  ctx.save();
  ctx.globalAlpha = stroke.opacity;
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.tool === 'highlighter') {
    ctx.globalCompositeOperation = 'multiply';
    ctx.lineCap = 'butt';
  }

  // Geometric shapes
  if (stroke.tool === 'line' || stroke.tool === 'arrow' || stroke.tool === 'rect' || stroke.tool === 'ellipse') {
    const start = pts[0];
    const end = pts[pts.length - 1];
    ctx.lineWidth = stroke.width;
    ctx.beginPath();
    if (stroke.tool === 'line' || stroke.tool === 'arrow') {
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      if (stroke.tool === 'arrow') {
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        const head = Math.max(10, stroke.width * 3.8);
        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - head * Math.cos(angle - Math.PI / 6), end.y - head * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - head * Math.cos(angle + Math.PI / 6), end.y - head * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      }
    } else if (stroke.tool === 'rect') {
      ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
    } else if (stroke.tool === 'ellipse') {
      const cx = (start.x + end.x) / 2;
      const cy = (start.y + end.y) / 2;
      const rx = Math.abs(end.x - start.x) / 2;
      const ry = Math.abs(end.y - start.y) / 2;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Freehand dot
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, Math.max(1, stroke.width * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Pressure-sensitive variable stroke for fountain pen / S Pen
  if (stroke.tool === 'fountain') {
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const pressure = Math.max(0.25, Math.min(1.6, (p0.pressure + p1.pressure) * 0.7));
      ctx.lineWidth = Math.max(0.9, stroke.width * pressure);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  } else {
    ctx.lineWidth = stroke.width;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }

  ctx.restore();
}

function pointNearStroke(pt: InkPoint, stroke: InkStroke, threshold: number): boolean {
  for (const p of stroke.points) {
    const dx = p.x - pt.x;
    const dy = p.y - pt.y;
    if (dx * dx + dy * dy <= threshold * threshold) return true;
  }
  return false;
}

export const SPenCanvas: React.FC<SPenCanvasProps> = ({ pageId, pageTitle }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<InkStroke[]>([]);
  const [redoStack, setRedoStack] = useState<InkStroke[][]>([]);
  const [undoStack, setUndoStack] = useState<InkStroke[][]>([]);
  const [background, setBackground] = useState<PaperBackground>('lined');
  const [canvasHeight, setCanvasHeight] = useState<number>(DEFAULT_HEIGHT);
  const [tool, setTool] = useState<InkTool>('fountain');
  const [color, setColor] = useState<string>('#0f4c75');
  const [width, setWidth] = useState<number>(2.8);
  const [zoom, setZoom] = useState<number>(1);
  const [palmRejection, setPalmRejection] = useState<boolean>(false);
  const [lastPointerInfo, setLastPointerInfo] = useState<string>('Listo · S Pen / Mouse / Touch');

  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<InkStroke | null>(null);
  const hydratedPageRef = useRef<string | null>(null);

  // Load saved ink notebook for current page
  useEffect(() => {
    let active = true;
    hydratedPageRef.current = null;
    (async () => {
      const saved = await loadInkForPage(pageId);
      if (!active) return;
      if (saved) {
        setStrokes(saved.strokes || []);
        setBackground(saved.background || 'lined');
        setCanvasHeight(saved.canvasHeight || DEFAULT_HEIGHT);
      } else {
        setStrokes([]);
        setBackground('lined');
        setCanvasHeight(DEFAULT_HEIGHT);
      }
      setUndoStack([]);
      setRedoStack([]);
      hydratedPageRef.current = pageId;
    })();
    return () => {
      active = false;
    };
  }, [pageId]);

  // Persist ink changes cleanly
  const persistNotebook = useCallback(
    (nextStrokes: InkStroke[], nextBg: PaperBackground, nextHeight: number) => {
      if (hydratedPageRef.current !== pageId) return;
      const payload: InkNotebookData = {
        strokes: nextStrokes,
        background: nextBg,
        canvasHeight: nextHeight,
        canvasWidth: DEFAULT_WIDTH,
        updatedAt: Date.now()
      };
      void saveInkForPage(pageId, payload);
    },
    [pageId]
  );

  // Redraw canvas whenever strokes, background, or height change
  const renderAll = useCallback(
    (liveStroke?: InkStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(DEFAULT_WIDTH * dpr);
      const targetH = Math.round(canvasHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground(ctx, DEFAULT_WIDTH, canvasHeight, background);
      for (const s of strokes) {
        drawStroke(ctx, s);
      }
      if (liveStroke) {
        drawStroke(ctx, liveStroke);
      }
    },
    [strokes, background, canvasHeight]
  );

  useEffect(() => {
    renderAll(null);
  }, [renderAll]);

  const toCanvasPoint = (e: PointerEvent | React.PointerEvent<HTMLCanvasElement>): InkPoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * DEFAULT_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * canvasHeight;
    const pressure = e.pointerType === 'pen' ? Math.max(0.15, e.pressure || 0.5) : 0.65;
    return { x, y, pressure };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (palmRejection && e.pointerType === 'touch') {
      // Allow palm/finger to scroll the container naturally
      return;
    }
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);

    const pTypeLabel =
      e.pointerType === 'pen'
        ? `S Pen · presión ${Math.round((e.pressure || 0.5) * 100)}%`
        : e.pointerType === 'touch'
          ? 'Táctil'
          : 'Mouse';
    setLastPointerInfo(pTypeLabel);

    const pt = toCanvasPoint(e);

    if (tool === 'eraser_stroke') {
      const remaining = strokes.filter((s) => !pointNearStroke(pt, s, 18));
      if (remaining.length !== strokes.length) {
        setUndoStack((prev) => [...prev.slice(-29), strokes]);
        setRedoStack([]);
        setStrokes(remaining);
        persistNotebook(remaining, background, canvasHeight);
      }
      drawingRef.current = true;
      return;
    }

    const strokeColor =
      tool === 'highlighter'
        ? color === '#111827'
          ? '#fde047'
          : color
        : color;
    const strokeWidth = tool === 'highlighter' ? Math.max(14, width * 4.5) : width;
    const strokeOpacity = tool === 'highlighter' ? 0.34 : tool === 'pencil' ? 0.78 : 1;

    const newStroke: InkStroke = {
      id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tool,
      color: strokeColor,
      width: strokeWidth,
      opacity: strokeOpacity,
      points: [pt]
    };

    drawingRef.current = true;
    currentStrokeRef.current = newStroke;
    renderAll(newStroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    if (palmRejection && e.pointerType === 'touch') return;
    e.preventDefault();

    const native = e.nativeEvent;
    const coalesced =
      typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : [native];

    if (tool === 'eraser_stroke') {
      const pt = toCanvasPoint(e);
      setStrokes((prev) => {
        const filtered = prev.filter((s) => !pointNearStroke(pt, s, 18));
        if (filtered.length !== prev.length) {
          persistNotebook(filtered, background, canvasHeight);
        }
        return filtered;
      });
      return;
    }

    const active = currentStrokeRef.current;
    if (!active) return;

    if (tool === 'line' || tool === 'arrow' || tool === 'rect' || tool === 'ellipse') {
      const pt = toCanvasPoint(e);
      active.points = [active.points[0], pt];
    } else {
      for (const ev of coalesced) {
        active.points.push(toCanvasPoint(ev));
      }
    }
    renderAll(active);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const finished = currentStrokeRef.current;
    currentStrokeRef.current = null;
    if (finished && finished.points.length > 0) {
      setUndoStack((prev) => [...prev.slice(-29), strokes]);
      setRedoStack([]);
      const next = [...strokes, finished];
      setStrokes(next);
      persistNotebook(next, background, canvasHeight);
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, strokes]);
    setStrokes(prev);
    persistNotebook(prev, background, canvasHeight);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, strokes]);
    setStrokes(next);
    persistNotebook(next, background, canvasHeight);
  };

  const handleClear = () => {
    if (strokes.length === 0) return;
    if (!window.confirm('¿Limpiar todos los trazos S Pen de esta página?')) return;
    setUndoStack((u) => [...u, strokes]);
    setRedoStack([]);
    setStrokes([]);
    persistNotebook([], background, canvasHeight);
  };

  const handleExtendHeight = () => {
    const nextH = canvasHeight + 1000;
    setCanvasHeight(nextH);
    persistNotebook(strokes, background, nextH);
  };

  const handleBgChange = (nextBg: PaperBackground) => {
    setBackground(nextBg);
    if (nextBg === 'dark' && color === '#111827') setColor('#ffffff');
    if (nextBg !== 'dark' && color === '#ffffff') setColor('#111827');
    persistNotebook(strokes, nextBg, canvasHeight);
  };

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `SPen_${pageTitle.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32)}.png`;
    a.click();
  };

  return (
    <div className="ink-workspace">
      <div className="ink-toolbar">
        {/* Tools */}
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'fountain' ? 'active' : ''}`}
          title="Pluma S Pen (sensible a presión)"
          onClick={() => setTool('fountain')}
        >
          <PenTool size={14} /> Pluma
        </button>
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'ballpoint' ? 'active' : ''}`}
          title="Bolígrafo uniforme"
          onClick={() => setTool('ballpoint')}
        >
          <Pen size={14} /> Boli
        </button>
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'pencil' ? 'active' : ''}`}
          title="Lápiz grafito"
          onClick={() => setTool('pencil')}
        >
          <Pencil size={14} /> Lápiz
        </button>
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'highlighter' ? 'active' : ''}`}
          title="Destacador translúcido"
          onClick={() => setTool('highlighter')}
        >
          <Highlighter size={14} /> Destacar
        </button>
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'eraser_stroke' ? 'active' : ''}`}
          title="Borrador de trazo completo"
          onClick={() => setTool('eraser_stroke')}
        >
          <Eraser size={14} /> Borrar
        </button>

        <div className="toolbar-sep" />

        {/* Shapes for physiological diagrams */}
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'arrow' ? 'active' : ''}`}
          title="Flecha (algoritmos / curvas)"
          onClick={() => setTool('arrow')}
        >
          <ArrowUpRight size={14} />
        </button>
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'line' ? 'active' : ''}`}
          title="Línea recta"
          onClick={() => setTool('line')}
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'rect' ? 'active' : ''}`}
          title="Rectángulo"
          onClick={() => setTool('rect')}
        >
          <Square size={14} />
        </button>
        <button
          type="button"
          className={`ink-tool-btn ${tool === 'ellipse' ? 'active' : ''}`}
          title="Elipse / Círculo"
          onClick={() => setTool('ellipse')}
        >
          <Circle size={14} />
        </button>

        <div className="toolbar-sep" />

        {/* Color Swatches */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          {COLOR_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              className={`ink-swatch ${color === c ? 'active' : ''}`}
              style={{
                background: c,
                boxShadow: c === '#ffffff' ? 'inset 0 0 0 1px #cbd5e1' : undefined
              }}
              title={`Color ${c}`}
              onClick={() => setColor(c)}
            />
          ))}
          <input
            type="color"
            value={color}
            title="Color personalizado"
            onChange={(e) => setColor(e.target.value)}
            style={{ width: 22, height: 22, border: 'none', background: 'transparent', cursor: 'pointer' }}
          />
        </div>

        {/* Stroke Width */}
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
          Grosor
          <input
            type="range"
            min={1}
            max={12}
            step={0.5}
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            style={{ width: 72, accentColor: 'var(--accent)' }}
          />
        </label>

        <div className="toolbar-sep" />

        {/* Paper Style */}
        <select
          className="toolbar-select"
          value={background}
          onChange={(e) => handleBgChange(e.target.value as PaperBackground)}
        >
          {PAPER_OPTIONS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>

        {/* Samsung S Pen Palm Rejection */}
        <button
          type="button"
          className={`ink-tool-btn ${palmRejection ? 'active' : ''}`}
          title="Modo Solo S Pen (Rechazo de Palma): dibuja con S Pen y desplaza la hoja con los dedos"
          onClick={() => setPalmRejection((v) => !v)}
        >
          <Hand size={14} /> {palmRejection ? 'Solo S Pen ON' : 'Rechazo Palma'}
        </button>

        <div className="toolbar-sep" />

        {/* Undo/Redo/Zoom/Export */}
        <button type="button" className="ink-tool-btn" onClick={handleUndo} disabled={undoStack.length === 0}>
          <Undo2 size={14} />
        </button>
        <button type="button" className="ink-tool-btn" onClick={handleRedo} disabled={redoStack.length === 0}>
          <Redo2 size={14} />
        </button>
        <button type="button" className="ink-tool-btn" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}>
          <ZoomOut size={14} />
        </button>
        <span style={{ fontSize: 11.5, minWidth: 38, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
        <button type="button" className="ink-tool-btn" onClick={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}>
          <ZoomIn size={14} />
        </button>
        <button type="button" className="ink-tool-btn" title="Exportar apunte como PNG" onClick={exportPng}>
          <Download size={14} /> PNG
        </button>
        <button type="button" className="ink-tool-btn" style={{ color: 'var(--danger)' }} onClick={handleClear}>
          <Trash2 size={14} />
        </button>
      </div>

      {/* Status info strip */}
      <div
        style={{
          padding: '4px 14px',
          fontSize: 11.5,
          color: 'var(--text-muted)',
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8
        }}
      >
        <span>
          ✍️ Cuaderno S Pen de <strong>{pageTitle}</strong> · {strokes.length} trazos · Alto {canvasHeight}px
        </span>
        <span>{lastPointerInfo}</span>
      </div>

      <div className="ink-viewport">
        <div
          className="ink-paper-frame"
          style={{
            width: `${DEFAULT_WIDTH * zoom}px`,
            height: `${canvasHeight * zoom}px`
          }}
        >
          <canvas
            ref={canvasRef}
            className={`ink-canvas ${palmRejection ? 'palm-rejection' : ''}`}
            style={{
              width: `${DEFAULT_WIDTH * zoom}px`,
              height: `${canvasHeight * zoom}px`
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>

        <button type="button" className="btn btn-primary" onClick={handleExtendHeight}>
          <Plus size={14} /> Extender hoja hacia abajo (+1000 px)
        </button>
      </div>
    </div>
  );
};
