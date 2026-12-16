import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FolderPlus,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import type { PageNode } from '../types/workspace';

interface SidebarProps {
  pages: PageNode[];
  activePageId: string;
  width: number;
  onResize: (w: number) => void;
  onSelectPage: (id: string) => void;
  onToggleTick: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onCreatePage: (parentId: string | null) => void;
  onOpenNewSessionModal: (seriesId: string) => void;
  onRenamePage: (id: string, title: string) => void;
  onDuplicatePage: (id: string) => void;
  onMovePage: (id: string, direction: 'up' | 'down') => void;
  onDeletePage: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  pages,
  activePageId,
  width,
  onResize,
  onSelectPage,
  onToggleTick,
  onToggleExpand,
  onCreatePage,
  onOpenNewSessionModal,
  onRenamePage,
  onDuplicatePage,
  onMovePage,
  onDeletePage,
  onExportBackup,
  onImportBackup
}) => {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [filterTickedOnly, setFilterTickedOnly] = useState(false);
  const [menuState, setMenuState] = useState<{ node: PageNode; x: number; y: number } | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const childrenMap = useMemo(() => {
    const map = new Map<string | null, PageNode[]>();
    for (const p of pages) {
      const list = map.get(p.parentId) ?? [];
      list.push(p);
      map.set(p.parentId, list);
    }
    for (const [, list] of map) {
      list.sort((a, b) => a.order - b.order);
    }
    return map;
  }, [pages]);

  const stats = useMemo(() => {
    const totalDocs = pages.filter((p) => p.kind !== 'section').length;
    const tickedCount = pages.filter((p) => p.ticked).length;
    const mastered = pages.filter((p) => p.status === 'dominado').length;
    return { totalDocs, tickedCount, mastered };
  }, [pages]);

  const matchingPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q && !filterTickedOnly) return null;
    return pages.filter((p) => {
      if (filterTickedOnly && !p.ticked) return false;
      if (!q) return true;
      const inTitle = p.title.toLowerCase().includes(q);
      const inTags = p.tags.some((t) => t.toLowerCase().includes(q));
      const inDate = (p.sessionDate ?? '').includes(q);
      const inSpeaker = (p.speaker ?? '').toLowerCase().includes(q);
      return inTitle || inTags || inDate || inSpeaker;
    });
  }, [pages, search, filterTickedOnly]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = width;
    const onMove = (ev: MouseEvent) => {
      const next = Math.max(240, Math.min(480, startW + (ev.clientX - startX)));
      onResize(next);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const startRename = (node: PageNode) => {
    setEditingId(node.id);
    setEditingTitle(node.title);
    setMenuState(null);
  };

  const commitRename = () => {
    if (editingId && editingTitle.trim()) {
      onRenamePage(editingId, editingTitle.trim());
    }
    setEditingId(null);
  };

  const renderNode = (node: PageNode, depth: number) => {
    const kids = childrenMap.get(node.id) ?? [];
    const hasKids = kids.length > 0;
    const isRoot = depth === 0;
    const isActive = node.id === activePageId;
    const isEditing = editingId === node.id;

    return (
      <div key={node.id}>
        <div
          className={`tree-row ${isActive ? 'active' : ''} ${isRoot ? 'root-section' : ''}`}
          style={{ paddingLeft: `${8 + depth * 14}px` }}
          onClick={() => {
            setMenuState(null);
            onSelectPage(node.id);
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            startRename(node);
          }}
        >
          <button
            type="button"
            className="tree-chevron"
            aria-label={node.expanded ? 'Contraer' : 'Desplegar'}
            style={{ visibility: hasKids ? 'visible' : 'hidden' }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(node.id);
            }}
          >
            {node.expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          <button
            type="button"
            className={`tree-tick ${node.ticked ? 'ticked' : ''}`}
            title={
              node.ticked
                ? 'Quitar tick (cerrar pestaña fijada)'
                : 'Marcar con tick para abrir y fijar en el panel derecho'
            }
            onClick={(e) => {
              e.stopPropagation();
              onToggleTick(node.id);
            }}
          >
            <Check size={11} strokeWidth={3} />
          </button>

          <span className="tree-icon">{node.icon}</span>

          {isEditing ? (
            <input
              className="tree-rename-input"
              value={editingTitle}
              autoFocus
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setEditingTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') setEditingId(null);
              }}
            />
          ) : (
            <span className="tree-label" title={node.title}>
              {node.title}
            </span>
          )}

          {!isEditing && (
            <div className="tree-actions" onClick={(e) => e.stopPropagation()}>
              {node.kind === 'class_series' ? (
                <button
                  type="button"
                  className="tree-action-btn"
                  title="Nueva clase / pasada con fecha (Año → Mes → Día)"
                  onClick={() => onOpenNewSessionModal(node.id)}
                >
                  <CalendarPlus size={13} />
                </button>
              ) : (
                <button
                  type="button"
                  className="tree-action-btn"
                  title="Agregar subpágina / subíndice"
                  onClick={() => onCreatePage(node.id)}
                >
                  <Plus size={13} />
                </button>
              )}
              <button
                type="button"
                className="tree-action-btn"
                title="Más opciones (renombrar, mover, duplicar, eliminar)"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setMenuState({
                    node,
                    x: Math.min(rect.left, window.innerWidth - 210),
                    y: Math.min(rect.bottom + 4, window.innerHeight - 230)
                  });
                }}
              >
                <MoreHorizontal size={13} />
              </button>
            </div>
          )}
        </div>

        {hasKids && node.expanded && (
          <div>{kids.map((child) => renderNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  const roots = childrenMap.get(null) ?? [];

  return (
    <aside className="sidebar" style={{ width: `${width}px` }}>
      <div className="sidebar-header">
        <div className="brand-row">
          <div className="brand-title-wrap">
            <div className="brand-badge">UCI</div>
            <div className="brand-text">
              <div className="brand-title">Medicina Intensiva</div>
              <div className="brand-subtitle">Subespecialidad · Libro Vivo</div>
            </div>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${filterTickedOnly ? 'btn-primary' : ''}`}
            title="Filtrar solo temas marcados con tick"
            onClick={() => setFilterTickedOnly((v) => !v)}
          >
            <Check size={12} /> {stats.tickedCount}
          </button>
        </div>

        <div className="search-box">
          <Search size={14} />
          <input
            id="sidebar-search"
            className="search-input"
            placeholder="Buscar capítulo, patología, fecha…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="tree-action-btn"
              style={{ position: 'absolute', right: 4 }}
              onClick={() => setSearch('')}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="sidebar-stats">
          <span>{stats.totalDocs} páginas clínicas</span>
          <span>{stats.mastered} dominadas</span>
        </div>
      </div>

      <div className="sidebar-tree">
        {matchingPages ? (
          matchingPages.length === 0 ? (
            <div style={{ padding: 16, fontSize: 12.5, color: 'var(--text-muted)' }}>
              No se encontraron temas con ese filtro.
            </div>
          ) : (
            matchingPages.map((p) => (
              <div
                key={p.id}
                className={`tree-row ${p.id === activePageId ? 'active' : ''}`}
                style={{ paddingLeft: 10 }}
                onClick={() => onSelectPage(p.id)}
              >
                <button
                  type="button"
                  className={`tree-tick ${p.ticked ? 'ticked' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleTick(p.id);
                  }}
                >
                  <Check size={11} strokeWidth={3} />
                </button>
                <span className="tree-icon">{p.icon}</span>
                <span className="tree-label">{p.title}</span>
              </div>
            ))
          )
        ) : (
          roots.map((root) => renderNode(root, 0))
        )}
      </div>

      <div className="sidebar-footer">
        <button
          id="btn-new-root-section"
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={() => onCreatePage(null)}
        >
          <FolderPlus size={14} /> Nueva sección o tema
        </button>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{ flex: 1 }}
            title="Exportar respaldo completo en JSON"
            onClick={onExportBackup}
          >
            <Download size={13} /> Respaldo
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ flex: 1 }}
            title="Restaurar respaldo desde JSON"
            onClick={() => importRef.current?.click()}
          >
            <Upload size={13} /> Importar
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportBackup(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      <div className="sidebar-resizer" onMouseDown={startResize} />

      {menuState && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 55 }}
          onClick={() => setMenuState(null)}
        >
          <div
            className="slash-menu"
            style={{ left: menuState.x, top: menuState.y, width: 205 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="slash-menu-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {menuState.node.icon} {menuState.node.title}
            </div>
            <button type="button" className="slash-item" onClick={() => startRename(menuState.node)}>
              <Pencil size={14} /> <span className="slash-item-title">Renombrar</span>
            </button>
            <button
              type="button"
              className="slash-item"
              onClick={() => {
                onCreatePage(menuState.node.id);
                setMenuState(null);
              }}
            >
              <Plus size={14} /> <span className="slash-item-title">Agregar subpágina</span>
            </button>
            <button
              type="button"
              className="slash-item"
              onClick={() => {
                onMovePage(menuState.node.id, 'up');
                setMenuState(null);
              }}
            >
              <ArrowUp size={14} /> <span className="slash-item-title">Subir orden</span>
            </button>
            <button
              type="button"
              className="slash-item"
              onClick={() => {
                onMovePage(menuState.node.id, 'down');
                setMenuState(null);
              }}
            >
              <ArrowDown size={14} /> <span className="slash-item-title">Bajar orden</span>
            </button>
            <button
              type="button"
              className="slash-item"
              onClick={() => {
                onDuplicatePage(menuState.node.id);
                setMenuState(null);
              }}
            >
              <Copy size={14} /> <span className="slash-item-title">Duplicar</span>
            </button>
            <button
              type="button"
              className="slash-item"
              style={{ color: 'var(--danger)' }}
              onClick={() => {
                onDeletePage(menuState.node.id);
                setMenuState(null);
              }}
            >
              <Trash2 size={14} /> <span className="slash-item-title">Eliminar</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
