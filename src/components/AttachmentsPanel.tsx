import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Mic,
  Paperclip,
  Square,
  Trash2,
  Upload
} from 'lucide-react';
import mammoth from 'mammoth';
import {
  deleteAttachment,
  loadAttachmentBlob,
  loadAttachmentsMetaForPage,
  saveAttachment,
  updateAttachmentMeta
} from '../storage/db';
import type { AttachmentMeta } from '../types/workspace';

interface AttachmentsPanelProps {
  pageId: string;
  pageTitle: string;
  onCountChange?: (count: number) => void;
}

function classifyFile(file: File): AttachmentMeta['category'] {
  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  if (mime.includes('pdf') || name.endsWith('.pdf')) return 'pdf';
  if (
    mime.includes('wordprocessingml') ||
    mime.includes('msword') ||
    name.endsWith('.docx') ||
    name.endsWith('.doc')
  )
    return 'word';
  if (
    mime.includes('presentation') ||
    mime.includes('powerpoint') ||
    name.endsWith('.pptx') ||
    name.endsWith('.ppt')
  )
    return 'ppt';
  if (mime.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|webm)$/.test(name)) return 'audio';
  if (mime.startsWith('video/') || /\.(mp4|mov|mkv|avi)$/.test(name)) return 'video';
  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/.test(name)) return 'image';
  return 'other';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AttachmentsPanel: React.FC<AttachmentsPanelProps> = ({
  pageId,
  pageTitle,
  onCountChange
}) => {
  const [items, setItems] = useState<AttachmentMeta[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRef = useRef<HTMLMediaElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const refresh = async () => {
    const list = await loadAttachmentsMetaForPage(pageId);
    setItems(list);
    onCountChange?.(list.length);
  };

  useEffect(() => {
    setSelectedId(null);
    setDocxHtml(null);
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId]);

  useEffect(() => {
    let active = true;
    let urlToRevoke: string | null = null;
    setDocxHtml(null);
    setPreviewUrl(null);

    if (!selectedId) return;
    const meta = items.find((i) => i.id === selectedId);
    if (!meta) return;

    (async () => {
      const blob = await loadAttachmentBlob(meta.id);
      if (!blob || !active) return;

      if (meta.category === 'word' && meta.name.toLowerCase().endsWith('.docx')) {
        try {
          const buf = await blob.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer: buf });
          if (active) setDocxHtml(result.value);
        } catch {
          if (active)
            setDocxHtml(
              '<p>No se pudo previsualizar este archivo Word directamente, pero puedes descargarlo con el botón superior.</p>'
            );
        }
      } else {
        urlToRevoke = URL.createObjectURL(blob);
        if (active) setPreviewUrl(urlToRevoke);
      }
    })();

    return () => {
      active = false;
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke);
    };
  }, [selectedId, items]);

  useEffect(() => {
    if (mediaRef.current) {
      mediaRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, previewUrl]);

  const handleFiles = async (fileList: FileList | File[]) => {
    const arr = Array.from(fileList);
    let lastId: string | null = null;
    for (const file of arr) {
      const id = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const meta: AttachmentMeta = {
        id,
        pageId,
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        category: classifyFile(file),
        createdAt: Date.now(),
        notes: ''
      };
      await saveAttachment(meta, file);
      lastId = id;
    }
    await refresh();
    if (lastId) setSelectedId(lastId);
  };

  const handleDownload = async (meta: AttachmentMeta) => {
    const blob = await loadAttachmentBlob(meta.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = meta.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDelete = async (id: string) => {
    await deleteAttachment(id);
    if (selectedId === id) setSelectedId(null);
    await refresh();
  };

  const handleNotesChange = async (meta: AttachmentMeta, notes: string) => {
    const updated = { ...meta, notes };
    setItems((prev) => prev.map((it) => (it.id === meta.id ? updated : it)));
    await updateAttachmentMeta(updated);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const stamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
        const file = new File([blob], `Audio_${pageTitle.slice(0, 22)}_${stamp}.webm`, {
          type: 'audio/webm'
        });
        await handleFiles([file]);
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch {
      window.alert('No se pudo acceder al micrófono. Verifica permisos del navegador.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsRecording(false);
  };

  const selectedMeta = items.find((i) => i.id === selectedId) ?? null;

  const renderCategoryIcon = (cat: AttachmentMeta['category']) => {
    switch (cat) {
      case 'pdf':
        return <FileText size={18} color="#dc2626" />;
      case 'word':
        return <FileText size={18} color="#2563eb" />;
      case 'ppt':
        return <FileSpreadsheet size={18} color="#d97706" />;
      case 'audio':
        return <FileAudio size={18} color="#0d9488" />;
      case 'video':
        return <FileVideo size={18} color="#7c3aed" />;
      case 'image':
        return <FileImage size={18} color="#16a34a" />;
      default:
        return <Paperclip size={18} />;
    }
  };

  return (
    <div className="workspace-scroll">
      <div className="attachments-wrap">
        <div
          className={`dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files.length > 0) void handleFiles(e.dataTransfer.files);
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>
            Adjunta material a «{pageTitle}»
          </div>
          <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--text-muted)' }}>
            Arrastra aquí o selecciona <strong>PDF, Word (.docx), PowerPoint (.ppt/.pptx), Audios, Videos o Imágenes</strong>. Se guardan localmente en tu navegador (IndexedDB).
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} /> Adjuntar archivos
            </button>
            {!isRecording ? (
              <button type="button" className="btn" onClick={startRecording}>
                <Mic size={14} /> Grabar audio de clase / pasada
              </button>
            ) : (
              <button
                type="button"
                className="btn"
                style={{ background: 'var(--danger)', color: '#fff', borderColor: 'var(--danger)' }}
                onClick={stopRecording}
              >
                <Square size={13} /> Detener grabación ({Math.floor(recordSeconds / 60)}:
                {String(recordSeconds % 60).padStart(2, '0')})
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.ppt,.pptx,audio/*,video/*,image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files?.length) void handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)', fontSize: 13.5 }}>
            Aún no hay archivos adjuntos en esta página. Sube un PDF, Word, PPT, audio o video para visualizarlo aquí mismo.
          </div>
        ) : (
          <div className="attachments-grid">
            {items.map((item) => (
              <div
                key={item.id}
                className={`attachment-card ${selectedId === item.id ? 'selected' : ''}`}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedId(item.id)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  {renderCategoryIcon(item.category)}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      title={item.name}
                    >
                      {item.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {item.category.toUpperCase()} · {formatSize(item.size)}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDownload(item);
                    }}
                  >
                    <Download size={12} /> Descargar
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ color: 'var(--danger)' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDelete(item.id);
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedMeta && (
          <div className="attachment-preview-box">
            <div className="attachment-preview-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                {renderCategoryIcon(selectedMeta.category)}
                <strong style={{ fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {selectedMeta.name}
                </strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {(selectedMeta.category === 'audio' || selectedMeta.category === 'video') && (
                  <select
                    className="toolbar-select"
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(Number(e.target.value))}
                  >
                    <option value={1}>1.0x</option>
                    <option value={1.25}>1.25x</option>
                    <option value={1.5}>1.5x</option>
                    <option value={2}>2.0x</option>
                  </select>
                )}
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => void handleDownload(selectedMeta)}
                >
                  <Download size={13} /> Descargar
                </button>
              </div>
            </div>

            {selectedMeta.category === 'pdf' && previewUrl && (
              <iframe
                src={previewUrl}
                title={selectedMeta.name}
                style={{ width: '100%', height: 640, border: 'none' }}
              />
            )}

            {selectedMeta.category === 'word' && docxHtml && (
              <div className="docx-render" dangerouslySetInnerHTML={{ __html: docxHtml }} />
            )}

            {selectedMeta.category === 'image' && previewUrl && (
              <div style={{ padding: 16, textAlign: 'center', background: 'var(--bg-app)' }}>
                <img
                  src={previewUrl}
                  alt={selectedMeta.name}
                  style={{ maxWidth: '100%', maxHeight: 600, borderRadius: 8 }}
                />
              </div>
            )}

            {selectedMeta.category === 'audio' && previewUrl && (
              <div style={{ padding: 20 }}>
                <audio
                  ref={(el) => {
                    mediaRef.current = el;
                  }}
                  controls
                  src={previewUrl}
                  style={{ width: '100%' }}
                />
              </div>
            )}

            {selectedMeta.category === 'video' && previewUrl && (
              <div style={{ padding: 16, background: '#000' }}>
                <video
                  ref={(el) => {
                    mediaRef.current = el;
                  }}
                  controls
                  src={previewUrl}
                  style={{ width: '100%', maxHeight: 520 }}
                />
              </div>
            )}

            {(selectedMeta.category === 'ppt' || selectedMeta.category === 'other') && (
              <div style={{ padding: 20, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                <p style={{ marginTop: 0 }}>
                  Archivo <strong>{selectedMeta.name}</strong> almacenado correctamente en tu biblioteca.
                  Descárgalo para abrirlo en PowerPoint / Samsung Office y registra abajo tus apuntes clave por diapositiva o timestamp.
                </p>
              </div>
            )}

            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-subtle)' }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Notas del adjunto (diapositivas clave, minutos del audio/video, citas):
              </label>
              <textarea
                rows={3}
                style={{
                  width: '100%',
                  padding: 10,
                  borderRadius: 8,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-app)',
                  fontSize: 13
                }}
                placeholder="Ej: Min 14:20 — fórmula de driving pressure; Diapositiva 18 — algoritmo de prono…"
                value={selectedMeta.notes ?? ''}
                onChange={(e) => void handleNotesChange(selectedMeta, e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
