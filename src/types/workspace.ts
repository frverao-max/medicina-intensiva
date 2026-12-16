export type PageKind =
  | 'section'
  | 'document'
  | 'class_series'
  | 'class_session'
  | 'pasada'
  | 'simulation_ventilator'
  | 'simulation_echo'
  | 'simulation_hemo'
  | 'simulation_acidbase'
  | 'anatomy_3d';

export type AnatomyModelId = 'heart' | 'brain' | 'lungs' | 'vessels';

export type StudyStatus = 'por_estudiar' | 'en_curso' | 'dominado';

export type PaperBackground = 'blank' | 'lined' | 'grid' | 'dotted' | 'ecg' | 'dark';

export type InkTool =
  | 'fountain'
  | 'ballpoint'
  | 'highlighter'
  | 'pencil'
  | 'eraser_stroke'
  | 'eraser_area'
  | 'line'
  | 'arrow'
  | 'rect'
  | 'ellipse';

export interface InkPoint {
  x: number;
  y: number;
  pressure: number;
}

export interface InkStroke {
  id: string;
  tool: InkTool;
  color: string;
  width: number;
  opacity: number;
  points: InkPoint[];
}

export interface InkNotebookData {
  strokes: InkStroke[];
  background: PaperBackground;
  canvasHeight: number;
  canvasWidth: number;
  updatedAt: number;
}

export interface AttachmentMeta {
  id: string;
  pageId: string;
  name: string;
  mimeType: string;
  size: number;
  category: 'pdf' | 'word' | 'ppt' | 'audio' | 'video' | 'image' | 'other';
  createdAt: number;
  notes?: string;
}

export interface PageNode {
  id: string;
  parentId: string | null;
  title: string;
  icon: string;
  kind: PageKind;
  order: number;
  ticked: boolean;
  expanded?: boolean;
  coverColor?: string;
  status?: StudyStatus;
  tags: string[];
  linkedPageIds: string[];
  sessionDate?: string; // YYYY-MM-DD for classes & pasadas
  speaker?: string;
  scheduleLabel?: string;
  anatomyModel?: AnatomyModelId;
  contentHtml: string;
  fontFamily?: string;
  createdAt: number;
  updatedAt: number;
}

export interface WorkspaceBackup {
  version: number;
  exportedAt: string;
  pages: PageNode[];
  inkByPage: Record<string, InkNotebookData>;
  attachmentsMeta: AttachmentMeta[];
}
