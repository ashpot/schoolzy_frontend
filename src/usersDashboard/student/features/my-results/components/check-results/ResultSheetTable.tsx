import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { gradeStyles } from "../../utils/gradeUtils";
import { isGrade } from "../../utils/mapResult";
import type { ResultSheet } from "../../types";
import { staggerContainer } from "@/landing/animations/variants";
import { rowVariant } from "../../../dashboard/animations/variants";

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-text-muted uppercase">{label}</p>
      <p className="font-medium text-text-primary">{value || "—"}</p>
    </div>
  );
}

function GradeBadge({ grade }: { grade: string }) {
  if (!isGrade(grade)) return <span className="text-text-muted">—</span>;
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${gradeStyles[grade]}`}>{grade}</span>;
}

export default function ResultSheetTable({ result }: { result: ResultSheet }) {
  return (
    <div className="bg-white rounded-2xl card-shadow p-6">
      <h3 className="section-title mb-5">Result Sheet</h3>

      {!result.published && (
        <div className="flex items-center gap-2 mb-5 px-3 py-2 rounded-lg bg-amber-50 border border-amber-100 text-xs text-amber-800">
          <AlertTriangle size={14} />
          Results for this term haven't been published yet, so these figures may change.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6 text-body-small">
        <Info label="Student Name" value={result.studentName} />
        <Info label="Admission Number" value={result.admissionNumber} />
        <Info label="Class" value={result.className} />
        <Info label="Session" value={result.session} />
        <Info label="Term" value={result.term} />
      </div>

      {result.subjects.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-secondary">No subject results for this term yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-text-muted uppercase border-b border-border-line02">
                <th className="py-2 pr-4">Subject</th>
                <th className="py-2 pr-4">Teacher</th>
                {result.columns.map((c) => (
                  <th key={c.code} className="py-2 pr-4 whitespace-nowrap">
                    {c.name} <span className="normal-case">/{c.weight}</span>
                  </th>
                ))}
                <th className="py-2 pr-4 whitespace-nowrap">Total /{result.totalWeight}</th>
                <th className="py-2 pr-4">Grade</th>
                <th className="py-2 pr-4">Remark</th>
                <th className="py-2">Position</th>
              </tr>
            </thead>
            <motion.tbody variants={staggerContainer} initial="hidden" animate="show">
              {result.subjects.map((s) => (
                <motion.tr key={s.key} variants={rowVariant} className="border-b border-border-line02 last:border-0">
                  <td className="py-3 pr-4 font-medium text-text-primary">{s.subject}</td>
                  <td className="py-3 pr-4 text-text-secondary">{s.teacher || "—"}</td>
                  {result.columns.map((c) => (
                    <td key={c.code} className="py-3 pr-4 text-text-secondary">{s.scores[c.code]}</td>
                  ))}
                  <td className="py-3 pr-4 font-semibold">{s.total}</td>
                  <td className="py-3 pr-4"><GradeBadge grade={s.grade} /></td>
                  <td className="py-3 pr-4 text-text-secondary">{s.remark || "—"}</td>
                  <td className="py-3 text-text-secondary">{s.position ?? "—"}</td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 mt-6 pt-5 border-t border-border-line02">
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5">
          <p className="text-xs text-amber-700 font-medium mb-0.5">
            Overall Remark{result.overallGrade && ` · Grade ${result.overallGrade}`}
          </p>
          <p className="text-body-small text-amber-800">{result.overallRemark || "No remark yet."}</p>
        </div>
        <div className="space-y-2 text-body-small">
          <Info label="Form Teacher's Comment" value={result.formTeacherComment} />
          <Info label="Head Teacher's Comment" value={result.headTeacherComment} />
          {result.nextTermBegins && <Info label="Next Term Begins" value={result.nextTermBegins} />}
        </div>
      </div>
    </div>
  );
}