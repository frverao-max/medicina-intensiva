import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Calendar,
  CalendarPlus,
  CheckSquare,
  Code,
  FilePlus2,
  Highlighter,
  Image as ImageIcon,
  Italic,
  LayoutTemplate,
  Link2,
  List,
  ListOrdered,
  Palette,
  Plus,
  Printer,
  Quote,
  Strikethrough,
  Table as TableIcon,
  Tag,
  Underline,
  User,
  X
} from 'lucide-react';
import { CLINICAL_TEMPLATES } from '../data/templates';
import type { PageNode, StudyStatus } from '../types/workspace';

interface NotionEditorProps {
  page: PageNode;
  subpages: PageNode[];
  onUpdatePage: (patch: Partial<PageNode>) => void;
  onSelectPage: (id: string) => void;
  onCreateSubpage: (parentId: string) => void;
  onOpenNewSessionModal: (seriesId: string) => void;
}

const EMOJI_OPTIONS = [
  '🏥', '🩺', '🧠', '🫀', '🫁', '🧬', '🩸', '💧',
  '⚗️', '🦠', '💉', '🚑', '📋', '🎓', '📰', '🕛',
  '🕓', '🌅', '📄', '📘', '✍️', '🎛️', '🧊', '⚡',
  '🚨', '💡', '✅', '⚠️', '🔬', '📈', '🗂️', '📅'
];

const COVER_PRESETS = [
  '',
  'linear-gradient(120deg, #0f2942 0%, #1d4e6e 60%, #2a6f8f 100%)',
  'linear-gradient(120deg, #0d5c55 0%, #138a7e 100%)',
  'linear-gradient(120deg, #6b1d2f 0%, #a23244 100%)',
  'linear-gradient(120deg, #7c4a03 0%, #b7791f 100%)',
  'linear-gradient(120deg, #1f2937 0%, #374151 100%)'
];

const FONT_OPTIONS = [
  { label: 'Sans Clínica (Inter)', value: 'Inter, sans-serif' },
  { label: 'Editorial (Source Serif)', value: '"Source Serif 4", Georgia, serif' },
  { label: 'Monoespaciada (JetBrains)', value: '"JetBrains Mono", monospace' },
  { label: 'Notas a mano (Caveat)', value: 'Caveat, cursive' },
  { label: 'Sistema Samsung / Nativa', value: 'system-ui, -apple-system, sans-serif' }
];

interface SlashAction {
  id: string;
  icon: string;
  title: string;
  desc: string;
  run: () => void;
}

export const NotionEditor: React.FC<NotionEditorProps> = ({
  page,
  subpages,
  onUpdatePage,
  onSelectPage,
  onCreateSubpage,
  onOpenNewSessionModal
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const lastPageIdRef = useRef<string>(page.id);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [textColor, setTextColor] = useState('#0f4c75');
  const [bgColor, setBgColor] = useState('#fef08a');
  const [slashPos, setSlashPos] = useState<{ x: number; y: number } | null>(null);
  const [saveStamp, setSaveStamp] = useState<string>('Guardado');

  // Sync editor DOM only when switching pages or when externally reset
  useEffect(() => {
    if (editorRef.current && lastPageIdRef.current !== page.id) {
      editorRef.current.innerHTML = page.contentHtml || '<p></p>';
      lastPageIdRef.current = page.id;
    }
  }, [page.id, page.contentHtml]);

  useEffect(() => {
    if (editorRef.current && !editorRef.current.dataset.hydrated) {
      editorRef.current.innerHTML = page.contentHtml || '<p></p>';
      editorRef.current.dataset.hydrated = 'true';
    }
  }, [page.contentHtml]);

  const emitContentChange = () => {
    if (!editorRef.current) return;
    onUpdatePage({ contentHtml: editorRef.current.innerHTML });
    setSaveStamp('Guardado ' + new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }));
  };

  const exec = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    emitContentChange();
  };

  const insertHtml = (html: string) => {
    editorRef.current?.focus();
    document.execCommand('insertHTML', false, html);
    emitContentChange();
  };

  const applyFontSizePx = (px: string) => {
    if (!px) return;
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      document.execCommand('fontSize', false, '7');
      const fonts = editorRef.current?.querySelectorAll('font[size="7"]');
      fonts?.forEach((f) => {
        const span = document.createElement('span');
        span.style.fontSize = `${px}px`;
        span.innerHTML = f.innerHTML;
        f.replaceWith(span);
      });
      emitContentChange();
    } else {
      insertHtml(`<span style="font-size:${px}px;">Texto</span>`);
    }
  };

  const insertTable = () => {
    insertHtml(`
      <table>
        <thead>
          <tr><th>Parámetro / Concepto</th><th>Descripción</th><th>Conducta en UCI</th></tr>
        </thead>
        <tbody>
          <tr><td>Elemento 1</td><td></td><td></td></tr>
          <tr><td>Elemento 2</td><td></td><td></td></tr>
        </tbody>
      </table><p><br/></p>
    `);
  };

  const insertChecklist = () => {
    insertHtml(`
      <ul class="checklist">
        <li><input type="checkbox" /> <span>Ítem de verificación 1</span></li>
        <li><input type="checkbox" /> <span>Ítem de verificación 2</span></li>
      </ul><p><br/></p>
    `);
  };

  const insertCallout = (variant: 'info' | 'warn' | 'pearl' | 'success', label: string) => {
    insertHtml(
      `<div class="callout callout-${variant}"><strong>${label}:</strong> Escribe aquí el detalle clínico…</div><p><br/></p>`
    );
  };

  const insertToggle = () => {
    insertHtml(
      `<details class="notion-toggle" open><summary>Bloque desplegable (haz clic para ocultar/mostrar)</summary><p>Escribe aquí criterios, dosis o explicaciones extensas…</p></details><p><br/></p>`
    );
  };

  const insertInlineImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        insertHtml(`<figure><img src="${reader.result}" alt="${file.name}" /></figure><p><br/></p>`);
      }
    };
    reader.readAsDataURL(file);
  };

  const applyTemplate = (html: string, mode: 'append' | 'replace') => {
    if (!editorRef.current) return;
    if (mode === 'replace') {
      editorRef.current.innerHTML = html;
    } else {
      editorRef.current.innerHTML = editorRef.current.innerHTML + html;
    }
    emitContentChange();
    setShowTemplates(false);
  };

  const slashActions: SlashAction[] = [
    { id: 'h1', icon: 'H1', title: 'Título principal', desc: 'Encabezado grande de capítulo', run: () => exec('formatBlock', 'h1') },
    { id: 'h2', icon: 'H2', title: 'Subtítulo de sección', desc: 'Divide el capítulo con línea inferior', run: () => exec('formatBlock', 'h2') },
    { id: 'h3', icon: 'H3', title: 'Encabezado menor', desc: 'Subsección de detalle', run: () => exec('formatBlock', 'h3') },
    { id: 'check', icon: '☑️', title: 'Checklist interactivo', desc: 'Lista de verificación clínica', run: insertChecklist },
    { id: 'table', icon: '📊', title: 'Tabla clínica', desc: 'Comparativa de fármacos o parámetros', run: insertTable },
    { id: 'info', icon: '📌', title: 'Callout Clínico (Azul)', desc: 'Concepto clave o ecuación', run: () => insertCallout('info', '📌 Punto clave') },
    { id: 'warn', icon: '⚠️', title: 'Alerta Crítica (Rojo)', desc: 'Bandera roja / contraindicación', run: () => insertCallout('warn', '⚠️ Alerta crítica') },
    { id: 'pearl', icon: '💡', title: 'Perla Docente (Ámbar)', desc: 'Aporte de staff / pasada', run: () => insertCallout('pearl', '💡 Perla docente') },
    { id: 'toggle', icon: '▸', title: 'Desplegable (Toggle)', desc: 'Oculta y muestra detalles tipo Notion', run: insertToggle },
    { id: 'code', icon: '</>', title: 'Bloque fórmula / código', desc: 'Ecuación o protocolo exacto', run: () => insertHtml('<pre><code>Driving Pressure = Pplat - PEEP_total</code></pre><p><br/></p>') }
  ];

  const handleEditorKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === '/') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        setSlashPos({
          x: Math.min(rect.left, window.innerWidth - 290),
          y: Math.min(rect.bottom + 8, window.innerHeight - 330)
        });
      }
    } else if (e.key === 'Escape') {
      setSlashPos(null);
    } else if (slashPos && e.key !== 'Shift') {
      setSlashPos(null);
    }
  };

  const runSlashAction = (action: SlashAction) => {
    // Remove the trailing "/" character just typed
    document.execCommand('delete');
    setSlashPos(null);
    action.run();
  };

  const addTag = () => {
    const clean = tagInput.trim();
    if (!clean) return;
    if (!page.tags.includes(clean)) {
      onUpdatePage({ tags: [...page.tags, clean] });
    }
    setTagInput('');
  };

  const cycleCover = () => {
    const idx = COVER_PRESETS.indexOf(page.coverColor ?? '');
    const next = COVER_PRESETS[(idx + 1) % COVER_PRESETS.length];
    onUpdatePage({ coverColor: next });
  };

  return (
    <div className="workspace-scroll" onClick={() => setSlashPos(null)}>
      {page.coverColor && <div className="page-cover" style={{ background: page.coverColor }} />}

      <div className="notion-container">
        {/* Quick page actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm btn-ghost" onClick={cycleCover}>
            <Palette size={13} /> {page.coverColor ? 'Cambiar portada' : 'Agregar portada'}
          </button>
          {page.kind === 'class_series' && (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => onOpenNewSessionModal(page.id)}
            >
              <CalendarPlus size={13} /> Nueva sesión con fecha (Año → Mes → Día)
            </button>
          )}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                setShowTemplates((v) => !v);
              }}
            >
              <LayoutTemplate size={13} /> Insertar plantilla
            </button>
            {showTemplates && (
              <div
                className="slash-menu"
                style={{ position: 'absolute', left: 0, top: 34, width: 310 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="slash-menu-title">Plantillas Clínicas UCI</div>
                {CLINICAL_TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.id}
                    style={{
                      padding: '8px',
                      borderRadius: 7,
                      borderBottom: '1px solid var(--border-subtle)'
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 13 }}>
                      {tpl.icon} {tpl.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', margin: '2px 0 6px' }}>
                      {tpl.description}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => applyTemplate(tpl.html, 'append')}
                      >
                        Añadir abajo
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => applyTemplate(tpl.html, 'replace')}
                      >
                        Reemplazar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            title="Imprimir o guardar página como PDF"
            onClick={() => window.print()}
          >
            <Printer size={13} /> Imprimir / PDF
          </button>
          <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--text-muted)' }}>
            {saveStamp}
          </span>
        </div>

        {/* Emoji + Title */}
        <div className="page-header-top">
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="page-emoji-btn"
              title="Cambiar ícono"
              onClick={() => setShowEmojiPicker((v) => !v)}
            >
              {page.icon}
            </button>
            {showEmojiPicker && (
              <div className="emoji-popover">
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    className="emoji-option"
                    onClick={() => {
                      onUpdatePage({ icon: em });
                      setShowEmojiPicker(false);
                    }}
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
          </div>
          <input
            className="page-title-input"
            value={page.title}
            placeholder="Título del capítulo, patología o sesión…"
            onChange={(e) => onUpdatePage({ title: e.target.value })}
          />
        </div>

        {/* Notion-style Metadata Properties */}
        <div className="page-properties">
          <div className="prop-row">
            <span className="prop-label">
              <Calendar size={13} /> Fecha
            </span>
            <input
              type="date"
              className="prop-input"
              value={page.sessionDate ?? ''}
              onChange={(e) => onUpdatePage({ sessionDate: e.target.value })}
            />
          </div>
          <div className="prop-row">
            <span className="prop-label">
              <User size={13} /> Docente
            </span>
            <input
              type="text"
              className="prop-input"
              placeholder="Staff / Expositor / Turno"
              value={page.speaker ?? ''}
              onChange={(e) => onUpdatePage({ speaker: e.target.value })}
            />
          </div>
          <div className="prop-row">
            <span className="prop-label">Estado</span>
            <select
              className="prop-select"
              value={page.status ?? 'por_estudiar'}
              onChange={(e) => onUpdatePage({ status: e.target.value as StudyStatus })}
            >
              <option value="por_estudiar">📘 Por estudiar</option>
              <option value="en_curso">⚡ En curso / repasando</option>
              <option value="dominado">✅ Dominado</option>
            </select>
          </div>
        </div>

        {/* Tags */}
        <div className="tags-wrap">
          <Tag size={13} style={{ color: 'var(--text-muted)' }} />
          {page.tags.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
              <button
                type="button"
                aria-label={`Quitar etiqueta ${tag}`}
                onClick={() => onUpdatePage({ tags: page.tags.filter((t) => t !== tag) })}
              >
                <X size={11} />
              </button>
            </span>
          ))}
          <input
            className="prop-input"
            style={{ maxWidth: 170, height: 24, fontSize: 12 }}
            placeholder="+ Etiqueta (Enter)"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag();
              }
            }}
          />
        </div>

        {/* Rich Formatting Toolbar */}
        <div className="editor-toolbar">
          <select
            className="toolbar-select"
            title="Tipo de letra de la página"
            value={page.fontFamily || 'Inter, sans-serif'}
            onChange={(e) => onUpdatePage({ fontFamily: e.target.value })}
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>

          <select
            className="toolbar-select"
            title="Estilo de bloque"
            defaultValue="p"
            onChange={(e) => {
              exec('formatBlock', e.target.value);
              e.target.value = 'p';
            }}
          >
            <option value="p">Párrafo</option>
            <option value="h1">Título 1</option>
            <option value="h2">Título 2</option>
            <option value="h3">Título 3</option>
            <option value="blockquote">Cita</option>
          </select>

          <select
            className="toolbar-select"
            title="Tamaño de letra"
            defaultValue=""
            onChange={(e) => {
              applyFontSizePx(e.target.value);
              e.target.value = '';
            }}
          >
            <option value="">Tamaño</option>
            <option value="12">12 px</option>
            <option value="14">14 px</option>
            <option value="16">16 px</option>
            <option value="18">18 px</option>
            <option value="22">22 px</option>
            <option value="26">26 px</option>
            <option value="32">32 px</option>
          </select>

          <div className="toolbar-sep" />

          <button type="button" className="toolbar-btn" title="Negrita" onClick={() => exec('bold')}>
            <Bold size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Cursiva" onClick={() => exec('italic')}>
            <Italic size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Subrayado" onClick={() => exec('underline')}>
            <Underline size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Tachado" onClick={() => exec('strikeThrough')}>
            <Strikethrough size={14} />
          </button>

          <label className="color-input-btn" title="Color de texto">
            <span style={{ fontWeight: 700, color: textColor }}>A</span>
            <input
              type="color"
              value={textColor}
              onChange={(e) => {
                setTextColor(e.target.value);
                exec('foreColor', e.target.value);
              }}
            />
          </label>

          <label className="color-input-btn" title="Color de resaltado">
            <Highlighter size={13} />
            <input
              type="color"
              value={bgColor}
              onChange={(e) => {
                setBgColor(e.target.value);
                exec('hiliteColor', e.target.value);
              }}
            />
          </label>

          <div className="toolbar-sep" />

          <button type="button" className="toolbar-btn" title="Alinear izquierda" onClick={() => exec('justifyLeft')}>
            <AlignLeft size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Centrar" onClick={() => exec('justifyCenter')}>
            <AlignCenter size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Alinear derecha" onClick={() => exec('justifyRight')}>
            <AlignRight size={14} />
          </button>

          <div className="toolbar-sep" />

          <button type="button" className="toolbar-btn" title="Lista con viñetas" onClick={() => exec('insertUnorderedList')}>
            <List size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Lista numerada" onClick={() => exec('insertOrderedList')}>
            <ListOrdered size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Checklist" onClick={insertChecklist}>
            <CheckSquare size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Insertar tabla" onClick={insertTable}>
            <TableIcon size={14} />
          </button>
          <button type="button" className="toolbar-btn" title="Cita" onClick={() => exec('formatBlock', 'blockquote')}>
            <Quote size={14} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            title="Callout clínico"
            onClick={() => insertCallout('info', '📌 Nota clínica')}
          >
            📌
          </button>
          <button
            type="button"
            className="toolbar-btn"
            title="Perla docente"
            onClick={() => insertCallout('pearl', '💡 Perla')}
          >
            💡
          </button>
          <button type="button" className="toolbar-btn" title="Bloque desplegable (Toggle)" onClick={insertToggle}>
            ▸ Toggle
          </button>
          <button
            type="button"
            className="toolbar-btn"
            title="Fórmula / código"
            onClick={() => insertHtml('<pre><code>PPC = PAM - PIC</code></pre><p><br/></p>')}
          >
            <Code size={14} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            title="Insertar enlace"
            onClick={() => {
              const url = window.prompt('Pega la URL (DOI, PubMed, UpToDate, etc.):');
              if (url) exec('createLink', url);
            }}
          >
            <Link2 size={14} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            title="Insertar imagen inline"
            onClick={() => imgInputRef.current?.click()}
          >
            <ImageIcon size={14} />
          </button>
          <input
            ref={imgInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) insertInlineImage(f);
              e.target.value = '';
            }}
          />
        </div>

        {/* Rich Content Editable Canvas */}
        <div
          ref={editorRef}
          className="notion-editor-content"
          contentEditable
          suppressContentEditableWarning
          style={{ fontFamily: page.fontFamily || 'var(--font-sans)' }}
          onInput={emitContentChange}
          onKeyUp={handleEditorKeyUp}
        />

        {/* Slash Menu */}
        {slashPos && (
          <div
            className="slash-menu"
            style={{ left: slashPos.x, top: slashPos.y }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="slash-menu-title">Insertar bloque (/)</div>
            {slashActions.map((act) => (
              <button
                key={act.id}
                type="button"
                className="slash-item"
                onClick={() => runSlashAction(act)}
              >
                <span style={{ width: 24, textAlign: 'center', fontWeight: 700 }}>{act.icon}</span>
                <div>
                  <div className="slash-item-title">{act.title}</div>
                  <div className="slash-item-desc">{act.desc}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Subpages Grid (Notion Book Navigation) */}
        <div className="subpages-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
              Subíndices y páginas hijas ({subpages.length})
            </h3>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                page.kind === 'class_series'
                  ? onOpenNewSessionModal(page.id)
                  : onCreateSubpage(page.id)
              }
            >
              <Plus size={13} />{' '}
              {page.kind === 'class_series' ? 'Nueva sesión con fecha' : 'Agregar subpágina'}
            </button>
          </div>

          {subpages.length > 0 ? (
            <div className="subpages-grid">
              {subpages.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className="subpage-card"
                  onClick={() => onSelectPage(sp.id)}
                >
                  <span style={{ fontSize: 20 }}>{sp.icon}</span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {sp.title}
                    </div>
                    {sp.sessionDate && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {sp.sessionDate} {sp.speaker ? `· ${sp.speaker}` : ''}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 8 }}>
              <FilePlus2 size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Puedes crear subcapítulos infinitos dentro de esta página con el botón de arriba o desde la barra lateral.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
