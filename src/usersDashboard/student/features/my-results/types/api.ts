export interface RawTerm {
  id: number;
  name: string;
  is_active: boolean;
}

export interface RawResultSubject {
  subject_id: number;
  subject: string;
  teacher: string;
  total: number;
  average: number;
  grade: string;
  remark: string;
  position: number | null;
  [code: string]: string | number | null; // hw, cw, test, exam...
}

export interface RawResultComment {
  comment: string;
  teacher: string;
  date: string | null;
}

export interface RawStudentResult {
  student: {
    full_name: string;
    admission_number: string | null;
    class_group: string;
  };
  term: { id: number; name: string; session: string; published: boolean };
  assessment_types: { id: number; name: string; code: string; terminal_percentage: number }[];
  summary: {
    subjects_offered: number;
    total: number;
    average: number;
    grade: string;
    remark: string;
    class_position: number | null;
    students_count: number | null;
  };
  comments: { form_teacher: RawResultComment; head_teacher: RawResultComment };
  subjects: RawResultSubject[];
  calendar: { school_closes: string | null; next_term_begins: string | null };
  performance: {
    best_subject: { subject: string; score: number } | null;
    weakest_subject: { subject: string; score: number } | null;
    passed_subjects: number;
    failed_subjects: number;
    pass_rate: number;
  };
}