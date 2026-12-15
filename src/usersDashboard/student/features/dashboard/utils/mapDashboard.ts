import type { StudentDashboardResponse, StudentDetails, Subject } from "../types";

const DASH = "—";

export function mapStudent(res: StudentDashboardResponse): StudentDetails {
  const p = res.profile;
  const g = res.class_group;
  return {
    name: p.full_name || `${p.first_name} ${p.last_name}`.trim() || DASH,
    className: g?.class || p.class_group || DASH,
    admissionNumber: p.admission_number || DASH,
    currentClass: g?.name || p.class_group || DASH,
    formTeacher: g?.teacher?.full_name || "Not assigned yet",
  };
}

export const mapStudentSubjects = (res: StudentDashboardResponse): Subject[] =>
  (res.subjects ?? []).map((s) => ({
    id: String(s.id),
    name: s.subject || DASH,
    teacher: s.teacher_name || DASH,
  }));