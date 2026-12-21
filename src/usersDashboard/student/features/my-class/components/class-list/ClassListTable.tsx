import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Users } from "lucide-react";
import { avatarColor, getInitials } from "../../utils/avatar";
import type { Classmate } from "../../types";
import { staggerContainer } from "@/shared/utils/animations";
import { rowVariant } from "@/usersDashboard/teacher/features/results/animations/variants";

const PAGE_SIZE = 15;

interface Props {
  className: string;
  classmates: Classmate[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export default function ClassListTable({ className, classmates, isLoading, isError, onRetry }: Props) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? classmates.filter((c) => c.name.toLowerCase().includes(q)) : classmates;
  }, [classmates, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  return (
    <div className="bg-white rounded-2xl card-shadow overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
        <div className="flex items-center gap-2">
          <Users size={16} className="text-brand-primary" />
          <h3 className="section-title">{className || "My Classmates"}</h3>
          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-brand-primary text-xs">
            {classmates.length} students
          </span>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search classmate..."
            className="pl-8 pr-3 py-2 text-sm rounded-lg border border-border-line02 bg-bg-input focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 w-56"
          />
        </div>
      </div>

      {isLoading ? (
        <p className="p-10 text-center text-sm text-text-secondary border-t border-border-line02">Loading classmates…</p>
      ) : isError ? (
        <div className="p-10 text-center space-y-3 border-t border-border-line02">
          <p className="text-sm text-danger">Could not load your classmates.</p>
          <button type="button" onClick={onRetry} className="px-4 py-2 text-sm rounded-xl border border-border-line02 hover:border-brand-primary hover:text-brand-primary">Retry</button>
        </div>
      ) : rows.length === 0 ? (
        <p className="p-10 text-center text-sm text-text-secondary border-t border-border-line02">
          {search ? "No matching classmates." : "No classmates found."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-text-muted uppercase border-y border-border-line02">
                <th className="py-3 px-6 font-medium">#</th>
                <th className="py-3 px-6 font-medium">Photo & Full Name</th>
                <th className="py-3 px-6 font-medium">Gender</th>
              </tr>
            </thead>
            <motion.tbody key={current} variants={staggerContainer} initial="hidden" animate="show">
              {rows.map((c, i) => (
                <motion.tr
                  key={c.id}
                  variants={rowVariant}
                  className={`border-b border-border-line02 last:border-0 hover:bg-gray-50/50 ${c.isCurrentUser ? "bg-blue-50/40" : ""}`}
                >
                  <td className="py-3 px-6 text-sm text-text-muted">{start + i + 1}</td>
                  <td className="py-3 px-6">
                    <div className="flex items-center gap-3">
                      {c.photo ? (
                        <img src={c.photo} alt="" className="w-9 h-9 rounded-full object-cover" />
                      ) : (
                        <div className={`w-9 h-9 rounded-full flex-center text-xs font-semibold ${avatarColor(c.name || "?")}`}>
                          {getInitials(c.name || "?")}
                        </div>
                      )}
                      <p className="font-medium text-text-primary flex items-center gap-2">
                        {c.name}
                        {c.isCurrentUser && (
                          <span className="px-1.5 py-0.5 rounded bg-brand-primary text-white text-[10px]">You</span>
                        )}
                      </p>
                    </div>
                  </td>
                  <td className="py-3 px-6 text-text-secondary">{c.gender || "—"}</td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      )}

      {!isLoading && !isError && filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-border-line02 text-xs text-text-secondary">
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