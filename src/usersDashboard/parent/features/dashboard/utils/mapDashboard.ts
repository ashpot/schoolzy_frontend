import type { Child, ParentDashboardResponse, ParentDetails } from "../types";

const DASH = "—";

export const mapParent = (res: ParentDashboardResponse): ParentDetails => {
  const p = res.profile;
  return {
    name: p.full_name || `${p.first_name} ${p.last_name}`.trim() || DASH,
    gender: p.sex,
    email: p.email || DASH,
    phone: p.phone || DASH,
    status: p.status || DASH,
  };
};

export const mapChildren = (res: ParentDashboardResponse): Child[] =>
  (res.children ?? []).map((c) => ({
    id: String(c.id),
    admissionNo: c.admission_number || DASH,
    fullName: c.full_name || `${c.first_name} ${c.last_name}`.trim() || DASH,
    gender: null,
    class: c.class_group ? String(c.class_group) : "Not assigned",
  }));