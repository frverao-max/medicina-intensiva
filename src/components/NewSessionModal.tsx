import React, { useState } from 'react';
import { CalendarPlus, X } from 'lucide-react';

interface NewSessionModalProps {
  seriesTitle: string;
  isPasada: boolean;
  isJournal: boolean;
  onClose: () => void;
  onConfirm: (data: { date: string; topic: string; speaker: string }) => void;
}

export const NewSessionModal: React.FC<NewSessionModalProps> = ({
  seriesTitle,
  isPasada,
  isJournal,
  onClose,
  onConfirm
}) => {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [topic, setTopic] = useState('');
  const [speaker, setSpeaker] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    onConfirm({
      date,
      topic: topic.trim() || (isPasada ? 'Pasada UCI' : isJournal ? 'Artículo Journal Club' : 'Nueva Clase'),
      speaker: speaker.trim()
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal-card" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <strong style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <CalendarPlus size={16} /> Nueva sesión en {seriesTitle}
          </strong>
          <button type="button" className="btn btn-icon btn-ghost" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-muted)' }}>
          Se organizará automáticamente dentro de <strong>Año → Mes → Día</strong> con la plantilla lista para escribir y adjuntar PPT, PDF, audios, videos y apuntes S Pen.
        </p>

        <div className="field-group">
          <label>Fecha</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>

        <div className="field-group">
          <label>{isPasada ? 'Título / Turno o Servicio' : isJournal ? 'Título del Paper / Estudio' : 'Tema de la clase'}</label>
          <input
            type="text"
            placeholder={
              isPasada
                ? 'Ej: Pasada UCI Quirúrgica — Turno Diurno'
                : isJournal
                  ? 'Ej: ANDROMEDA-SHOCK 2 · NEJM'
                  : 'Ej: Ventilación Protectora en SDRA'
            }
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            autoFocus
          />
        </div>

        <div className="field-group">
          <label>{isPasada ? 'Staff / Equipo a cargo' : 'Docente / Expositor'}</label>
          <input
            type="text"
            placeholder="Ej: Dr. / Dra. Staff UCI"
            value={speaker}
            onChange={(e) => setSpeaker(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary">
            Crear sesión organizada
          </button>
        </div>
      </form>
    </div>
  );
};
