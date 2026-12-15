import type { Subject, TeacherDashboardResponse, TeacherDetails } from "../types";

const DASH = "—";

export function mapTeacher(res: TeacherDashboardResponse): TeacherDetails {
  const p = res.profile;
  const classes = (res.assigned_classes ?? [])
    .map((c) => {
      const group = c.class_group__name?.trim();
      const parent = c.class_group__parent_class__name?.trim();
      if (!group) return "";
      return parent && parent.toLowerCase() !== group.toLowerCase() ? `${group} (${parent})` : group;
    })
    .filter(Boolean);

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

// One row per assignment (the API can repeat a subject name under different subject ids).
export const mapTeacherSubjects = (res: TeacherDashboardResponse): Subject[] =>
  (res.assigned_subjects ?? []).map((s) => ({
    id: String(s.id),
    name: s.subject__name || DASH,
    code: "", // the API has no subject code on this endpoint
    classes: s.class_group__name ? [s.class_group__name] : [],
  }));