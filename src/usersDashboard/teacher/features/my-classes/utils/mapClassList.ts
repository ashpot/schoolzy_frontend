import type { ClassOption, EnrolledStudent } from "../types";
import type { RawClassStudent, RawTeacherDashboard } from "../types/api";

// Backend sends class names in mixed case ("Junior secondary school one a").
const upper = (s: string | null | undefined) => (s ?? "").trim().toUpperCase();

export function mapClassOptions(raw: RawTeacherDashboard): ClassOption[] {
  const seen = new Set<number>();
  const options: ClassOption[] = [];
  for (const c of raw.assigned_classes ?? []) {
    if (seen.has(c.class_group_id)) continue;
    seen.add(c.class_group_id);
    options.push({ value: String(c.class_group_id), label: upper(c.class_group__name) });
  }
  return options;
}

export function mapStudents(rows: RawClassStudent[]): EnrolledStudent[] {
  return rows
    .filter((r) => r.role === "Student") // guard: never show staff or parents
    .map((r) => ({
      id: String(r.id),
      admissionNumber: r.admission_number ?? "",
      fullName: [r.first_name, r.last_name].filter(Boolean).join(" "),
      gender: r.sex === "Male" || r.sex === "Female" ? r.sex : "",
      className: upper(r.class_group?.name),
      photo: r.photo,
    }));
}