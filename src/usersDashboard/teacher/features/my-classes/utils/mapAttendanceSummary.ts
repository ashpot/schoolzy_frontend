import type { AttendanceSummary, TermOption } from "../types/summary";
import type { RawAttendanceSummary, RawTerm } from "../types/api";

const round1 = (n: number) => Math.round(n * 10) / 10;
const pct = (n: number, total: number) => (total > 0 ? round1((n / total) * 100) : 0);

const fmtDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export function mapTermOptions(rows: RawTerm[]): TermOption[] {
  return rows.map((t) => ({
    value: String(t.id),
    label: t.is_active ? `${t.name} (Active)` : t.name,
    isActive: t.is_active,
  }));
}

export function mapAttendanceSummary(raw: RawAttendanceSummary): AttendanceSummary {
  const s = raw.summary;
  const total = s.total_records ?? 0;
  const present = s.total_present ?? 0;
  const absent = s.total_absent ?? 0;
  const late = s.total_late ?? 0;

  return {
    className: (raw.class_group?.name ?? "").trim().toUpperCase(),
    termName: raw.term?.name ?? "",
    termRange: raw.term ? `${fmtDate(raw.term.start_date)} – ${fmtDate(raw.term.end_date)}` : "",
    hasRecords: total > 0,
    stats: {
      rate: round1(s.attendance_rate ?? 0),
      change: round1(s.attendance_rate_change ?? 0),
      totalStudents: s.total_students ?? 0,
      totalRecords: total,
      present,
      absent,
      late,
      presentPct: pct(present, total),
      absentPct: pct(absent, total),
      latePct: pct(late, total),
    },
    trend: (raw.weekly_trend ?? []).map((w) => ({ label: w.label, rate: round1(w.attendance_rate ?? 0) })),
    distribution: [
      { name: "Present", count: present, pct: pct(present, total) },
      { name: "Absent", count: absent, pct: pct(absent, total) },
      { name: "Late", count: late, pct: pct(late, total) },
    ],
    students: (raw.students ?? []).map((st) => ({
      id: String(st.student_id),
      name: (st.student_name ?? "").trim(),
      present: st.total_present ?? 0,
      absent: st.total_absent ?? 0,
      late: st.total_late ?? 0,
      percent: round1(st.attendance_percentage ?? 0),
      status: st.status ?? "",
    })),
  };
}