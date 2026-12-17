// ─── Backend shapes ───────────────────────────────────────────────────────────
export interface TeacherDashboardRaw {
  assigned_classes?: { class_group_id: number; class_group__name: string }[];
  assigned_subjects?: { subject_id: number; subject__name: string; class_group_id: number }[];
}

export interface ScoresheetResponse {
  class_group: { id: number; name: string };
  subject: { id: number; name: string };
  term: { id: number; name: string; session: string };
  assessment_types: { id: number; name: string }[];
  total_students: number;
  students: {
    id: number;
    student_session_record_id: number;
    student_name: string;
    scores: { assessment_type: number; assessment_name: string; score: number | null; score_id: number | null }[];
  }[];
}

export interface AssessmentTypeRaw {
  id: number;
  name: string;
  code: string | null;
  terminal_percentage: number;
  base_mark: number;
  weeklable: boolean;
  section: number | null;
}

export interface BulkScoreBatch {
  subject: number;
  term: number;
  class_group: number;
  students: {
    id: number;
    student_session_record_id: number;
    score: { assessment_type: number; score: number }[];
  }[];
}
export type BulkScoresPayload = BulkScoreBatch[];

export interface BulkScoresResponse {
  message: string;
  total_saved: number;
  created: number;
  updated: number;
}

// ─── UI shapes ────────────────────────────────────────────────────────────────
export interface ScoresheetSetup {
  term: string;
  classGroup: string;
  subject: string;
}

export interface SheetColumn {
  id: number;
  name: string;
  max: number | null; // base_mark: highest raw score allowed (null = no limit)
  weight: number | null; // terminal_percentage: points added to the term total
}

export interface SheetRow {
  studentId: number;
  recordId: number;
  name: string;
  saved: Record<number, number | null>;
}

export interface Scoresheet {
  classGroup: string;
  subject: string;
  term: string;
  session: string;
  columns: SheetColumn[];
  rows: SheetRow[];
}

// studentId → assessmentTypeId → typed value ("" when empty)
export type ScoreInputs = Record<string, Record<string, string>>;

export interface SaveSummary {
  created: number;
  updated: number;
}