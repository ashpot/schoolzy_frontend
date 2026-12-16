import { useMemo } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import SubmitButton from "@/shared/ui/SubmitButton";
import { staggerContainer } from "../../animations/variants";
import { countStatuses, formatLongDate } from "../../utils/attendanceMapper";
import AttendanceRow from "./AttendanceRow";
import type { AttendanceSession, AttendanceStatus, AttendanceStudent } from "../../types/attendance";

const PAGE_SIZE = 10;

interface Props {
  session: AttendanceSession;
  students: AttendanceStudent[];
  search: string;
  page: number;
  prefilled: boolean;
  markedCount: number;
  isSaving: boolean;
  saveError?: string;
  onSearchChange: (v: string) => void;
  onPageChange: (p: number) => void;
  onToggleStatus: (id: string, status: Exclude<AttendanceStatus, "unmarked">) => void;
  onMarkAllPresent: () => void;
  onReset: () => void;
  onSave: () => void;
}

const SEGMENTS = [
  { key: "present", label: "Present", bar: "bg-green-500", chip: "bg-green-50 text-green-700" },
  { key: "absent", label: "Absent", bar: "bg-danger", chip: "bg-red-50 text-danger" },
  { key: "late", label: "Late", bar: "bg-warning", chip: "bg-amber-50 text-warning" },
  { key: "unmarked", label: "Unmarked", bar: "bg-gray-200", chip: "bg-gray-100 text-text-muted" },
] as const;

export default function AttendancePanel(p: Props) {
  const counts = useMemo(() => countStatuses(p.students), [p.students]);
  const total = p.students.length;

  const filtered = useMemo(() => {
    const q = p.search.trim().toLowerCase();
    return q ? p.students.filter((s) => s.name.toLowerCase().includes(q) || s.admNo.toLowerCase().includes(q)) : p.students;
  }, [p.students, p.search]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(p.page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-white rounded-2xl card-shadow overflow-hidden">
      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="section-title">{p.session.className}</h2>
            <p className="text-xs text-text-muted mt-0.5">
              {formatLongDate(p.session.date)}
              {p.prefilled && " · Existing attendance loaded"}
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={p.onMarkAllPresent} disabled={total === 0} className="px-3 py-1.5 text-xs rounded-lg border border-border-line02 hover:border-green-500 hover:text-green-700 disabled:opacity-40">Mark all present</button>
            <button type="button" onClick={p.onReset} disabled={total === 0} className="px-3 py-1.5 text-xs rounded-lg border border-border-line02 hover:border-brand-primary hover:text-brand-primary disabled:opacity-40">Reset</button>
          </div>
        </div>

        <div className="flex h-2 rounded-full overflow-hidden bg-gray-100">
          {SEGMENTS.map((sg) => (
            <motion.div key={sg.key} className={sg.bar} animate={{ width: total ? `${(counts[sg.key] / total) * 100}%` : "0%" }} transition={{ duration: 0.3 }} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {SEGMENTS.map((sg) => (
            <span key={sg.key} className={`px-2.5 py-1 rounded-full text-xs font-medium ${sg.chip}`}>{sg.label} {counts[sg.key]}</span>
          ))}
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={p.search}
            onChange={(e) => p.onSearchChange(e.target.value)}
            placeholder="Search name or admission no."
            className="w-full pl-8 pr-3 py-2 text-sm rounded-xl border border-border-line02 bg-bg-input focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="p-10 text-center text-sm text-text-secondary border-t border-border-line02">
          {p.search ? "No matching students." : "No active students in this class."}
        </p>
      ) : (
        <motion.div key={current} variants={staggerContainer} initial="hidden" animate="show">
          {rows.map((s, i) => <AttendanceRow key={s.id} index={start + i + 1} student={s} onToggle={p.onToggleStatus} />)}
        </motion.div>
      )}

      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-border-line02 text-xs text-text-secondary">
          <span>Showing {start + 1}–{Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length}</span>
          <div className="flex gap-2">
            <button type="button" disabled={current === 1} onClick={() => p.onPageChange(current - 1)} className="px-3 py-1.5 rounded-lg border border-border-line02 disabled:opacity-40">Prev</button>
            <button type="button" disabled={current === pages} onClick={() => p.onPageChange(current + 1)} className="px-3 py-1.5 rounded-lg border border-border-line02 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      <form
        noValidate
        onSubmit={(e) => { e.preventDefault(); p.onSave(); }}
        className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-border-line02 bg-white"
      >
        <p className={`text-xs ${p.saveError ? "text-danger" : "text-text-muted"}`}>
          {p.saveError ?? (p.markedCount === 0 ? "Mark at least one student to save." : `${p.markedCount} of ${total} marked · unmarked students are not saved`)}
        </p>
        <SubmitButton label="Save Attendance" isLoading={p.isSaving} />
      </form>
    </motion.div>
  );
}