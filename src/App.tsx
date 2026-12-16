import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Columns2,
  FileText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  PenTool,
  Sun,
  X
} from 'lucide-react';
import { Anatomy3DViewer } from './components/Anatomy3DViewer';
import { AttachmentsPanel } from './components/AttachmentsPanel';
import { NewSessionModal } from './components/NewSessionModal';
import { NotionEditor } from './components/NotionEditor';
import { Sidebar } from './components/Sidebar';
import {
  AcidBaseSimulator,
  EchoPocusSimulator,
  HemodynamicSimulator,
  VentilatorSimulator
} from './components/Simulators';
import { SPenCanvas } from './components/SPenCanvas';
import { buildInitialPages } from './data/curriculum';
import { CLINICAL_TEMPLATES } from './data/templates';
import {
  deletePagesByIds,
  getSetting,
  loadAllAttachmentsMeta,
  loadAllInk,
  loadAllPages,
  loadAttachmentsMetaForPage,
  replaceAllInk,
  replaceAllPages,
  savePage,
  savePagesBulk,
  setSetting
} from './storage/db';
import type { PageNode, WorkspaceBackup } from './types/workspace';

type WorkspaceMode = 'document' | 'spen' | 'split' | 'attachments';

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export function App() {
  const [pages, setPages] = useState<PageNode[]>([]);
  const [activePageId, setActivePageId] = useState<string>('inicio');
  const [mode, setMode] = useState<WorkspaceMode>('document');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [sidebarWidth, setSidebarWidth] = useState<number>(315);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [attachmentCount, setAttachmentCount] = useState<number>(0);
  const [newSessionSeriesId, setNewSessionSeriesId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate workspace from IndexedDB on first load
  useEffect(() => {
    let mounted = true;
    (async () => {
      const savedTheme = await getSetting<'light' | 'dark'>('theme');
      if (mounted && savedTheme) setTheme(savedTheme);

      let loaded = await loadAllPages();
      if (loaded.length === 0) {
        loaded = buildInitialPages();
        await savePagesBulk(loaded);
      }
      if (!mounted) return;
      setPages(loaded);
      const savedActive = await getSetting<string>('activePageId');
      if (savedActive && loaded.some((p) => p.id === savedActive)) {
        setActivePageId(savedActive);
      } else {
        setActivePageId(loaded[0]?.id ?? 'inicio');
      }
      setHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (hydrated) void setSetting('theme', theme);
  }, [theme, hydrated]);

  useEffect(() => {
    if (hydrated && activePageId) {
      void setSetting('activePageId', activePageId);
      void loadAttachmentsMetaForPage(activePageId).then((list) => setAttachmentCount(list.length));
    }
  }, [activePageId, hydrated]);

  const pageMap = useMemo(() => {
    const m = new Map<string, PageNode>();
    for (const p of pages) m.set(p.id, p);
    return m;
  }, [pages]);

  const activePage = pageMap.get(activePageId) ?? pages[0] ?? null;

  const tickedPages = useMemo(() => {
    return pages.filter((p) => p.ticked);
  }, [pages]);

  const breadcrumbs = useMemo(() => {
    const chain: PageNode[] = [];
    let cur: PageNode | null = activePage;
    while (cur) {
      chain.unshift(cur);
      cur = cur.parentId ? pageMap.get(cur.parentId) ?? null : null;
    }
    return chain;
  }, [activePage, pageMap]);

  const activeSubpages = useMemo(() => {
    if (!activePage) return [];
    return pages
      .filter((p) => p.parentId === activePage.id)
      .sort((a, b) => a.order - b.order);
  }, [pages, activePage]);

  const updatePage = (id: string, patch: Partial<PageNode>) => {
    setPages((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const updated: PageNode = { ...p, ...patch, updatedAt: Date.now() };
        void savePage(updated);
        return updated;
      })
    );
  };

  const handleToggleTick = (id: string) => {
    const target = pageMap.get(id);
    if (!target) return;
    const nextTick = !target.ticked;
    updatePage(id, { ticked: nextTick });
    if (nextTick) {
      // Every item marked with tick opens right away in the large right panel
      setActivePageId(id);
    }
  };

  const handleToggleExpand = (id: string) => {
    const target = pageMap.get(id);
    if (!target) return;
    updatePage(id, { expanded: !target.expanded });
  };

  const handleCreatePage = (parentId: string | null) => {
    const siblings = pages.filter((p) => p.parentId === parentId);
    const maxOrder = siblings.reduce((acc, s) => Math.max(acc, s.order), -1);
    const id = `pg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const isRoot = parentId === null;
    const newPage: PageNode = {
      id,
      parentId,
      title: isRoot ? 'Nueva Sección Personalizada' : 'Nuevo Subtema / Apunte',
      icon: isRoot ? '📁' : '📄',
      kind: isRoot ? 'section' : 'document',
      order: maxOrder + 1,
      ticked: true,
      expanded: true,
      status: isRoot ? undefined : 'por_estudiar',
      tags: [],
      linkedPageIds: [],
      contentHtml:
        '<p>Escribe aquí con total libertad. Presiona <strong>/</strong> para insertar títulos, tablas, checklists, callouts o elige una plantilla clínica arriba.</p>',
      fontFamily: 'Inter, sans-serif',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const toSave: PageNode[] = [newPage];
    setPages((prev) => {
      const next = prev.map((p) => {
        if (p.id === parentId && !p.expanded) {
          const exp = { ...p, expanded: true };
          toSave.push(exp);
          return exp;
        }
        return p;
      });
      return [...next, newPage];
    });
    void savePagesBulk(toSave);
    setActivePageId(id);
  };

  const handleCreateDatedSession = (
    seriesId: string,
    data: { date: string; topic: string; speaker: string }
  ) => {
    const series = pageMap.get(seriesId);
    if (!series) return;

    const [yearStr, monthStr, dayStr] = data.date.split('-');
    const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
    const monthTitle = `${MONTH_NAMES[monthIdx]} ${yearStr}`;
    const shortMonth = MONTH_NAMES[monthIdx].slice(0, 3);

    const isPasada = series.id === 'pasadas' || series.title.toLowerCase().includes('pasada');
    const isJournal = series.title.toLowerCase().includes('journal');

    const toAdd: PageNode[] = [];
    const toUpdate: PageNode[] = [];

    // 1) Find or create Year folder under series
    let yearNode = pages.find((p) => p.parentId === seriesId && p.title === yearStr);
    if (!yearNode) {
      const sibs = pages.filter((p) => p.parentId === seriesId);
      yearNode = {
        id: `yr_${seriesId}_${yearStr}_${Date.now()}`,
        parentId: seriesId,
        title: yearStr,
        icon: '📅',
        kind: 'section',
        order: sibs.length,
        ticked: false,
        expanded: true,
        tags: [],
        linkedPageIds: [],
        contentHtml: `<div class="callout callout-info"><strong>📅 ${series.title} · Año ${yearStr}</strong></div>`,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      toAdd.push(yearNode);
    } else if (!yearNode.expanded) {
      toUpdate.push({ ...yearNode, expanded: true });
    }

    // 2) Find or create Month folder under Year
    let monthNode = pages.find((p) => p.parentId === yearNode!.id && p.title === monthTitle);
    if (!monthNode) {
      const sibs = pages.filter((p) => p.parentId === yearNode!.id);
      monthNode = {
        id: `mo_${yearNode.id}_${monthStr}_${Date.now()}`,
        parentId: yearNode.id,
        title: monthTitle,
        icon: '🗂️',
        kind: 'section',
        order: sibs.length,
        ticked: false,
        expanded: true,
        tags: [],
        linkedPageIds: [],
        contentHtml: `<div class="callout callout-info"><strong>🗂️ ${series.title} · ${monthTitle}</strong></div>`,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      toAdd.push(monthNode);
    } else if (!monthNode.expanded) {
      toUpdate.push({ ...monthNode, expanded: true });
    }

    // 3) Create the session page with matching clinical template
    const tplId = isPasada ? 'pasada' : isJournal ? 'journal' : 'clase';
    const tpl = CLINICAL_TEMPLATES.find((t) => t.id === tplId);
    const daySibs = pages.filter((p) => p.parentId === monthNode!.id);
    const sessionNode: PageNode = {
      id: `ses_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      parentId: monthNode.id,
      title: `${dayStr} ${shortMonth} · ${data.topic}`,
      icon: isPasada ? '🩺' : isJournal ? '📰' : '🎓',
      kind: isPasada ? 'pasada' : 'class_session',
      order: daySibs.length,
      ticked: true,
      expanded: true,
      status: 'en_curso',
      sessionDate: data.date,
      speaker: data.speaker,
      scheduleLabel: series.scheduleLabel ?? series.title,
      tags: [...series.tags, yearStr, MONTH_NAMES[monthIdx]],
      linkedPageIds: [],
      contentHtml: tpl?.html ?? '<p></p>',
      fontFamily: 'Inter, sans-serif',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    toAdd.push(sessionNode);

    if (!series.expanded) {
      toUpdate.push({ ...series, expanded: true });
    }

    setPages((prev) => {
      const updatedMap = new Map(toUpdate.map((u) => [u.id, u]));
      const merged = prev.map((p) => updatedMap.get(p.id) ?? p);
      return [...merged, ...toAdd];
    });
    void savePagesBulk([...toUpdate, ...toAdd]);
    setActivePageId(sessionNode.id);
    setNewSessionSeriesId(null);
  };

  const handleDuplicatePage = (id: string) => {
    const src = pageMap.get(id);
    if (!src) return;
    const siblings = pages.filter((p) => p.parentId === src.parentId);
    const dup: PageNode = {
      ...src,
      id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: `${src.title} (copia)`,
      order: siblings.length,
      ticked: true,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setPages((prev) => [...prev, dup]);
    void savePage(dup);
    setActivePageId(dup.id);
  };

  const handleMovePage = (id: string, direction: 'up' | 'down') => {
    const target = pageMap.get(id);
    if (!target) return;
    const siblings = pages
      .filter((p) => p.parentId === target.parentId)
      .sort((a, b) => a.order - b.order);
    const idx = siblings.findIndex((s) => s.id === id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= siblings.length) return;

    const a = siblings[idx];
    const b = siblings[swapIdx];
    const updatedA = { ...a, order: b.order };
    const updatedB = { ...b, order: a.order };

    setPages((prev) =>
      prev.map((p) => (p.id === updatedA.id ? updatedA : p.id === updatedB.id ? updatedB : p))
    );
    void savePagesBulk([updatedA, updatedB]);
  };

  const handleDeletePage = (id: string) => {
    const target = pageMap.get(id);
    if (!target) return;
    if (pages.length <= 1) return;

    // Collect full subtree
    const idsToDelete = new Set<string>([id]);
    let added = true;
    while (added) {
      added = false;
      for (const p of pages) {
        if (p.parentId && idsToDelete.has(p.parentId) && !idsToDelete.has(p.id)) {
          idsToDelete.add(p.id);
          added = true;
        }
      }
    }

    const msg =
      idsToDelete.size > 1
        ? `¿Eliminar «${target.title}» y sus ${idsToDelete.size - 1} subpáginas?`
        : `¿Eliminar «${target.title}»?`;
    if (!window.confirm(msg)) return;

    const remaining = pages.filter((p) => !idsToDelete.has(p.id));
    setPages(remaining);
    void deletePagesByIds(Array.from(idsToDelete));
    if (idsToDelete.has(activePageId)) {
      setActivePageId(remaining[0]?.id ?? '');
    }
  };

  const handleExportBackup = async () => {
    const [inkByPage, attachmentsMeta] = await Promise.all([loadAllInk(), loadAllAttachmentsMeta()]);
    const backup: WorkspaceBackup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      pages,
      inkByPage,
      attachmentsMeta
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medicina-intensiva-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as WorkspaceBackup;
      if (!Array.isArray(parsed.pages) || parsed.pages.length === 0) {
        window.alert('Archivo de respaldo no válido.');
        return;
      }
      if (!window.confirm(`¿Restaurar ${parsed.pages.length} páginas y sus apuntes S Pen? Esto reemplazará el árbol actual.`)) {
        return;
      }
      await replaceAllPages(parsed.pages);
      if (parsed.inkByPage) {
        await replaceAllInk(parsed.inkByPage);
      }
      setPages(parsed.pages);
      setActivePageId(parsed.pages[0].id);
    } catch {
      window.alert('Error al leer el archivo JSON de respaldo.');
    }
  };

  const renderInteractiveModule = (page: PageNode) => {
    if (page.kind === 'simulation_ventilator') return <VentilatorSimulator />;
    if (page.kind === 'simulation_echo') return <EchoPocusSimulator />;
    if (page.kind === 'simulation_hemo') return <HemodynamicSimulator />;
    if (page.kind === 'simulation_acidbase') return <AcidBaseSimulator />;
    if (page.kind === 'anatomy_3d') return <Anatomy3DViewer model={page.anatomyModel ?? 'heart'} />;
    return null;
  };

  const modalSeries = newSessionSeriesId ? pageMap.get(newSessionSeriesId) : null;

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <Sidebar
          pages={pages}
          activePageId={activePageId}
          width={sidebarWidth}
          onResize={setSidebarWidth}
          onSelectPage={setActivePageId}
          onToggleTick={handleToggleTick}
          onToggleExpand={handleToggleExpand}
          onCreatePage={handleCreatePage}
          onOpenNewSessionModal={(seriesId) => setNewSessionSeriesId(seriesId)}
          onRenamePage={(id, title) => updatePage(id, { title })}
          onDuplicatePage={handleDuplicatePage}
          onMovePage={handleMovePage}
          onDeletePage={handleDeletePage}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
        />
      )}

      <main className="main-workspace">
        {/* Top Bar */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-icon btn-ghost"
              title={sidebarOpen ? 'Ocultar barra lateral' : 'Mostrar barra lateral'}
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
            </button>

            <nav className="breadcrumbs" aria-label="Ruta actual">
              {breadcrumbs.map((b, idx) => (
                <React.Fragment key={b.id}>
                  {idx > 0 && <span>/</span>}
                  <button
                    type="button"
                    className="breadcrumb-link"
                    onClick={() => setActivePageId(b.id)}
                  >
                    {b.icon} {b.title}
                  </button>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="topbar-right">
            {activePage && (
              <button
                type="button"
                className={`btn btn-sm ${activePage.ticked ? 'btn-primary' : ''}`}
                onClick={() => handleToggleTick(activePage.id)}
              >
                <Check size={13} /> {activePage.ticked ? 'Fijado (Tick)' : 'Marcar Tick'}
              </button>
            )}
            <button
              type="button"
              className="btn btn-icon btn-ghost"
              title={theme === 'light' ? 'Modo oscuro UCI' : 'Modo claro clínico'}
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

        {/* Ticked Open Tabs Strip */}
        {tickedPages.length > 0 && (
          <div className="ticked-tabs-bar" aria-label="Temas señalados con tick">
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginRight: 4 }}>
              ✓ Abiertos:
            </span>
            {tickedPages.map((tp) => (
              <div
                key={tp.id}
                className={`ticked-tab ${tp.id === activePage?.id ? 'active' : ''}`}
                onClick={() => setActivePageId(tp.id)}
              >
                <span>{tp.icon}</span>
                <span style={{ maxWidth: 190, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {tp.title}
                </span>
                <button
                  type="button"
                  className="ticked-tab-close"
                  title="Quitar tick"
                  onClick={(e) => {
                    e.stopPropagation();
                    updatePage(tp.id, { ticked: false });
                  }}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Mode Bar: Documento Notion | Notas S Pen | Vista Dividida | Adjuntos */}
        {activePage && (
          <div className="workspace-mode-bar">
            <div className="segmented">
              <button
                type="button"
                className={`segmented-btn ${mode === 'document' ? 'active' : ''}`}
                onClick={() => setMode('document')}
              >
                <FileText size={14} /> Documento
              </button>
              <button
                type="button"
                className={`segmented-btn ${mode === 'spen' ? 'active' : ''}`}
                onClick={() => setMode('spen')}
              >
                <PenTool size={14} /> Notas S Pen
              </button>
              <button
                type="button"
                className={`segmented-btn ${mode === 'split' ? 'active' : ''}`}
                onClick={() => setMode('split')}
              >
                <Columns2 size={14} /> Dividido (Doc + S Pen)
              </button>
              <button
                type="button"
                className={`segmented-btn ${mode === 'attachments' ? 'active' : ''}`}
                onClick={() => setMode('attachments')}
              >
                <Paperclip size={14} /> Adjuntos
                {attachmentCount > 0 && <span className="badge-count">{attachmentCount}</span>}
              </button>
            </div>

            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {activePage.scheduleLabel ? `🗓️ ${activePage.scheduleLabel}` : '📘 Edición libre · Autoguardado local'}
            </div>
          </div>
        )}

        {/* Right Main Panel Body */}
        {activePage && (
          <div className="workspace-body">
            {(mode === 'document' || mode === 'split') && (
              <div className="workspace-pane">
                <div className="workspace-scroll">
                  {renderInteractiveModule(activePage)}
                  <NotionEditor
                    page={activePage}
                    subpages={activeSubpages}
                    onUpdatePage={(patch) => updatePage(activePage.id, patch)}
                    onSelectPage={setActivePageId}
                    onCreateSubpage={handleCreatePage}
                    onOpenNewSessionModal={(seriesId) => setNewSessionSeriesId(seriesId)}
                  />
                </div>
              </div>
            )}

            {(mode === 'spen' || mode === 'split') && (
              <div className={`workspace-pane ${mode === 'split' ? 'split-right' : ''}`}>
                <SPenCanvas pageId={activePage.id} pageTitle={activePage.title} />
              </div>
            )}

            {mode === 'attachments' && (
              <div className="workspace-pane">
                <AttachmentsPanel
                  pageId={activePage.id}
                  pageTitle={activePage.title}
                  onCountChange={setAttachmentCount}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {modalSeries && (
        <NewSessionModal
          seriesTitle={modalSeries.title}
          isPasada={modalSeries.id === 'pasadas' || modalSeries.title.toLowerCase().includes('pasada')}
          isJournal={modalSeries.title.toLowerCase().includes('journal')}
          onClose={() => setNewSessionSeriesId(null)}
          onConfirm={(data) => handleCreateDatedSession(modalSeries.id, data)}
        />
      )}
    </div>
  );
}

export default App;
