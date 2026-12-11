import type { Subject, TeacherDashboardResponse, TeacherDetails } from "../types";

const DASH = "—";

// Reads the first non-empty string among the given keys (shapes are unconfirmed).
function pick(item: unknown, keys: string[]): string {
  if (typeof item === "string") return item.trim();
  if (!item || typeof item !== "object") return "";
  const obj = item as Record<string, unknown>;
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

const CLASS_KEYS = ["class_group_name", "name", "title", "class_group"];
const SUBJECT_KEYS = ["subject_name", "name", "title", "subject"];

export function mapTeacher(res: TeacherDashboardResponse): TeacherDetails {
  const p = res.profile;
  const classes = (res.assigned_classes ?? []).map((c) => pick(c, CLASS_KEYS)).filter(Boolean);
  return {
    name: p.full_name || `${p.first_name} ${p.last_name}`.trim() || DASH,
    role: "Teacher", // TODO: the API has no subject-title text (e.g. "Mathematics Teacher")
    classAssigned: classes.length ? classes.join(", ") : "Not assigned yet",
    email: p.email || DASH,
    phone: p.phone || DASH,
    employmentNumber: p.employment_number || DASH,
    status: p.status || DASH,
  };
}

export function mapTeacherSubjects(res: TeacherDashboardResponse): Subject[] {
  return (res.assigned_subjects ?? [])
    .map((s, i): Subject => {
      const cls = pick(s, ["class_group_name", "class_group"]);
      return {
        id: String((s as { id?: unknown } | null)?.id ?? i),
        name: pick(s, SUBJECT_KEYS),
        code: pick(s, ["code", "subject_code"]),
        classes: cls ? [cls] : [],
      };
    })
    .filter((s) => s.name);
}