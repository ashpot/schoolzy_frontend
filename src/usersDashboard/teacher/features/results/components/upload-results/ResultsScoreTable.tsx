import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { staggerContainer, rowVariant } from "../../animations/variants";
import { gradeStyles } from "../../utils/gradeUtils";
import { avatarColor, getInitials } from "../../utils/avatar";
import { cellError, cellValue, normalize, summarizeRow } from "../../utils/scoreSheetMath";
import type { ScoreInputs, Scoresheet } from "../../types/uploadResults";

const PAGE_SIZE = 15;

interface Props {
  sheet: Scoresheet;
  inputs: ScoreInputs;
  original: ScoreInputs;
  search: string;
  onChange: (studentId: number, colId: number, value: string) => void;
}

export default function ResultsScoreTable({ sheet, inputs, original, search, onChange }: Props) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [search]);

  const q = search.trim().toLowerCase();
  const filtered = q ? sheet.rows.filter((r) => r.name.toLowerCase().includes(q)) : sheet.rows;
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  // Enter moves down the same column
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>, rowIdx: number, colIdx: number) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const next = document.querySelector<HTMLInputElement>(`[data-cell="${rowIdx + 1}:${colIdx}"]`);
    next?.focus();
    next?.select();
  };

  if (rows.length === 0) {
    return <p className="p-10 text-center text-sm text-text-secondary">No matching students.</p>;
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-text-muted uppercase text-left">
              <th className="px-6 py-3 font-medium">#</th>
              <th className="px-2 py-3 font-medium">Student</th>
              {sheet.columns.map((c) => (
                <th key={c.id} className="px-2 py-3 font-medium whitespace-nowrap">
                  {c.name}{c.max !== null && <span className="text-text-muted normal-case"> /{c.max}</span>}
                </th>
              ))}
              <th className="px-2 py-3 font-medium">Total</th>
              <th className="px-6 py-3 font-medium">Grade</th>
            </tr>
          </thead>
          <motion.tbody key={current} variants={staggerContainer} initial="hidden" animate="show">
            {rows.map((r, i) => {
              const sum = summarizeRow(sheet.columns, inputs[String(r.studentId)]);
              const rowIdx = start + i;
              return (
                <motion.tr key={r.studentId} variants={rowVariant} className="border-t border-border-line02 hover:bg-gray-50/50">
                  <td className="px-6 py-3 text-text-muted">{rowIdx + 1}</td>
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`flex-center w-8 h-8 rounded-full text-xs font-semibold ${avatarColor(r.name || "?")}`}>
                        {getInitials(r.name || "?")}
                      </span>
                      <span className="font-medium text-text-primary">{r.name}</span>
                    </div>
                  </td>
                  {sheet.columns.map((c, colIdx) => {
                    const v = cellValue(inputs, r.studentId, c.id);
                    const orig = cellValue(original, r.studentId, c.id);
                    const changed = normalize(v) !== normalize(orig);
                    const err = changed ? cellError(v, c, normalize(orig) !== "") : "";
                    return (
                      <td key={c.id} className="px-2 py-3">
                        <input
                          type="text"
                          inputMode="numeric"
                          data-cell={`${rowIdx}:${colIdx}`}
                          value={v}
                          title={err || undefined}
                          aria-invalid={!!err}
                          onChange={(e) => onChange(r.studentId, c.id, e.target.value)}
                          onKeyDown={(e) => onKey(e, rowIdx, colIdx)}
                          className={`w-16 text-center py-1.5 rounded-lg border focus:outline-none focus:ring-2 ${
                            err
                              ? "border-danger focus:ring-danger/20"
                              : changed
                                ? "border-brand-primary bg-blue-50/40 focus:ring-brand-primary/20"
                                : "border-border-line02 focus:ring-brand-primary/20"
                          }`}
                        />
                        {err && <p className="text-[10px] text-danger mt-0.5">{err}</p>}
                      </td>
                    );
                  })}
                  <td className="px-2 py-3 text-text-secondary whitespace-nowrap">
                    {sum.total !== null && sum.max !== null ? `${sum.total}/${sum.max}` : "—"}
                  </td>
                  <td className="px-6 py-3">
                    {sum.grade ? (
                      <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${gradeStyles[sum.grade]}`}>{sum.grade}</span>
                    ) : (
                      <span className="text-text-muted">—</span>
                    )}
                  </td>
                </motion.tr>
              );
            })}
          </motion.tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-6 py-3 border-t border-border-line02 text-xs text-text-secondary">
        <span>Showing {start + 1}–{Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length}</span>
        <div className="flex gap-2">
          <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)} className="px-3 py-1.5 rounded-lg border border-border-line02 disabled:opacity-40">Prev</button>
          <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)} className="px-3 py-1.5 rounded-lg border border-border-line02 disabled:opacity-40">Next</button>
        </div>
      </div>
    </>
  );
}