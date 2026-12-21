export type Grade = "A" | "B" | "C" | "D" | "E" | "F";

export interface TermOption {
  value: string;
  label: string;
  isActive: boolean;
}

export interface ResultColumn {
  code: string;
  name: string;
  weight: number;
}

export interface ResultSubjectRow {
  key: string;
  subject: string;
  teacher: string;
  scores: Record<string, string>; // code → display value
  total: string;
  grade: string;
  remark: string;
  position: number | null;
}

export interface ResultSheet {
  studentName: string;
  admissionNumber: string;
  className: string;
  session: string;
  term: string;
  published: boolean;
  columns: ResultColumn[];
  totalWeight: number;
  subjects: ResultSubjectRow[];
  average: string;
  overallGrade: string;
  overallRemark: string;
  classPosition: number | null;
  classSize: number | null;
  passed: number;
  failed: number;
  formTeacherComment: string;
  headTeacherComment: string;
  nextTermBegins: string;
}