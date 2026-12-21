import type { Classmate, MyClassInfo, RawClassmate, RawStudentDashboard } from "../types";

const titleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export function getCurrentUserId(): number | null {
  try {
    const u = JSON.parse(localStorage.getItem("schoolzy_user") ?? "null");
    const id = Number(u?.id ?? u?.user?.id);
    return Number.isFinite(id) ? id : null;
  } catch {
    return null;
  }
}

export function mapMyClass(raw: RawStudentDashboard): MyClassInfo | null {
  return raw.class_group
    ? { classGroupId: raw.class_group.id, className: raw.class_group.name.trim().toUpperCase() }
    : null;
}

function toGender(sex: string | null): Classmate["gender"] {
  return sex === "Male" || sex === "Female" ? sex : "";
}

export function mapClassmates(rows: RawClassmate[], currentUserId: number | null): Classmate[] {
  return rows
    .filter((r) => r.role === "Student" && r.is_active)
    .map((r): Classmate => ({
      id: String(r.id),
      name: titleCase([r.first_name, r.last_name].filter(Boolean).join(" ")),
      gender: toGender(r.sex),
      photo: r.photo,
      isCurrentUser: r.id === currentUserId,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}