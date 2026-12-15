import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Users } from "lucide-react";
import { avatarColor, getInitials } from "../../utils/avatar";
import { rowVariant, staggerContainer } from "../../animations/variants";
import type { EnrolledStudent } from "../../types";

const PAGE_SIZE = 10;

interface Props {
  className: string;
  students: EnrolledStudent[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const genderStyle = (g: EnrolledStudent["gender"]) =>
  g === "Male" ? "bg-blue-50 text-blue-600 border-blue-100"
  : g === "Female" ? "bg-pink-50 text-pink-600 border-pink-100"
  : "bg-gray-50 text-text-muted border-border-line02";

export default function EnrolledStudentsTable({ className, students, isLoading, isError, onRetry }: Props) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? students.filter((s) => s.fullName.toLowerCase().includes(q) || s.admissionNumber.toLowerCase().includes(q)) : students;
  }, [students, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  return (
    <div className="bg-white rounded-2xl card-shadow overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-border-line02">
        <div className="flex items-center gap-2">
          <h2 className="section-title">{className || "Enrolled Students"}</h2>
          <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-brand-primary">{students.length}</span>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search name or admission no."
            className="pl-8 pr-3 py-2 text-sm rounded-xl border border-border-line02 bg-bg-input focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 w-64"
          />
        </div>
      </div>

      {isLoading ? (
        <p className="p-10 text-center text-sm text-text-secondary">Loading students…</p>
      ) : isError ? (
        <div className="p-10 text-center space-y-3">
          <p className="text-sm text-danger">Could not load students.</p>
          <button type="button" onClick={onRetry} className="px-4 py-2 text-sm rounded-xl border border-border-line02 hover:border-brand-primary hover:text-brand-primary">Retry</button>
        </div>
      ) : rows.length === 0 ? (
        <div className="p-10 flex flex-col items-center gap-2 text-center">
          <span className="w-12 h-12 rounded-full bg-blue-50 flex-center"><Users size={20} className="text-brand-primary" /></span>
          <p className="text-sm font-medium text-text-primary">{query ? "No matching students" : "No students in this class"}</p>
          <p className="text-body-small text-text-secondary">{query ? "Try a different search." : "Students enrolled in this class will appear here."}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-text-muted">
                {["#", "Student", "Admission No.", "Gender", "Class"].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}
              </tr>
            </thead>
            <motion.tbody key={current} variants={staggerContainer} initial="hidden" animate="show">
              {rows.map((s, i) => (
                <motion.tr key={s.id} variants={rowVariant} className="border-t border-border-line02 hover:bg-gray-50/50">
                  <td className="px-5 py-3 text-text-muted">{start + i + 1}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {s.photo ? (
                        <img src={s.photo} alt="" className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <span className={`w-8 h-8 rounded-full flex-center text-xs font-semibold ${avatarColor(s.fullName || "?")}`}>{getInitials(s.fullName || "?")}</span>
                      )}
                      <span className="font-medium text-text-primary">{s.fullName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-text-secondary">{s.admissionNumber || "—"}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full border ${genderStyle(s.gender)}`}>{s.gender || "—"}</span>
                  </td>
                  <td className="px-5 py-3 text-text-secondary">{s.className || "—"}</td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      )}

      {!isLoading && !isError && filtered.length > 0 && (
        <div className="flex items-center justify-between p-4 border-t border-border-line02 text-xs text-text-secondary">
          <span>Showing {start + 1}–{Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length}</span>
          <div className="flex gap-2">
            <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)} className="px-3 py-1.5 rounded-lg border border-border-line02 disabled:opacity-40">Prev</button>
            <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)} className="px-3 py-1.5 rounded-lg border border-border-line02 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}