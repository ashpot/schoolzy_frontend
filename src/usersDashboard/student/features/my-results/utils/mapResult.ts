import type { RawStudentResult, RawTerm } from "../types/api";
import type { Grade, ResultSheet, TermOption } from "../types";

const titleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? String(Math.round(v * 10) / 10) : "—");

const fmtDate = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export function getCurrentUserId(): number | null {
  try {
    const u = JSON.parse(localStorage.getItem("schoolzy_user") ?? "null");
    const id = Number(u?.id ?? u?.user?.id);
    return Number.isFinite(id) ? id : null;
  } catch {
    return null;
  }
}

export const isGrade = (g: string): g is Grade => ["A", "B", "C", "D", "E", "F"].includes(g);

export function mapTermOptions(rows: RawTerm[]): TermOption[] {
  return rows.map((t) => ({
    value: String(t.id),
    label: t.is_active ? `${t.name} (Active)` : t.name,
    isActive: t.is_active,
  }));
}

export function mapResult(raw: RawStudentResult): ResultSheet {
  const columns = (raw.assessment_types ?? []).map((a) => ({
    code: a.code,
    name: titleCase(a.name),
    weight: a.terminal_percentage,
  }));

  return {
    studentName: titleCase(raw.student.full_name),
    admissionNumber: raw.student.admission_number ?? "",
    className: raw.student.class_group.trim().toUpperCase(),
    session: raw.term.session,
    term: titleCase(raw.term.name),
    published: raw.term.published,
    columns,
    totalWeight: columns.reduce((s, c) => s + c.weight, 0),
    subjects: (raw.subjects ?? []).map((s, i) => ({
      key: `${s.subject_id}-${i}`,
      subject: titleCase(s.subject),
      teacher: titleCase(s.teacher ?? ""),
      scores: Object.fromEntries(columns.map((c) => [c.code, num(s[c.code])])),
      total: num(s.total),
      grade: s.grade ?? "",
      remark: s.remark ?? "",
      position: s.position,
    })),
    average: num(raw.summary.average),
    overallGrade: raw.summary.grade ?? "",
    overallRemark: raw.summary.remark ?? "",
    classPosition: raw.summary.class_position,
    classSize: raw.summary.students_count,
    passed: raw.performance.passed_subjects ?? 0,
    failed: raw.performance.failed_subjects ?? 0,
    formTeacherComment: raw.comments.form_teacher.comment ?? "",
    headTeacherComment: raw.comments.head_teacher.comment ?? "",
    nextTermBegins: fmtDate(raw.calendar.next_term_begins),
  };
}