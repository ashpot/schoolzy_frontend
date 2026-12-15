import { BarChart3, CheckCircle2, XCircle, Clock } from "lucide-react";
import { attendanceBarColor } from "../../utils/avatar";
import type { SummaryStats } from "../../types/summary";

export default function AttendanceStatCards({ stats }: { stats: SummaryStats }) {
  const changeColor = stats.change > 0 ? "text-green-600" : stats.change < 0 ? "text-danger" : "text-text-muted";
  const changeText = `${stats.change > 0 ? "+" : ""}${stats.change}% vs prev term`;

  const cards = [
    { label: "Total Attendance Rate", value: `${stats.rate}%`, icon: <BarChart3 size={16} className="text-brand-primary" />, iconBg: "bg-blue-50", note: changeText, noteColor: changeColor, barColor: attendanceBarColor(stats.rate), barPct: stats.rate },
    { label: "Present", value: stats.present, icon: <CheckCircle2 size={16} className="text-green-600" />, iconBg: "bg-green-50", note: `Across ${stats.totalStudents} students · ${stats.totalRecords} records`, noteColor: "text-text-muted", barColor: "bg-green-500", barPct: stats.presentPct },
    { label: "Absent", value: stats.absent, icon: <XCircle size={16} className="text-danger" />, iconBg: "bg-red-50", note: `${stats.absentPct}% of total records`, noteColor: "text-text-muted", barColor: "bg-danger", barPct: stats.absentPct },
    { label: "Late Entries", value: stats.late, icon: <Clock size={16} className="text-warning" />, iconBg: "bg-amber-50", note: `${stats.latePct}% of total records`, noteColor: "text-text-muted", barColor: "bg-warning", barPct: stats.latePct },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-white rounded-2xl card-shadow p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-text-muted uppercase tracking-wide">{c.label}</p>
            <span className={`w-8 h-8 rounded-lg flex-center ${c.iconBg}`}>{c.icon}</span>
          </div>
          <p className="card-number">{c.value}</p>
          <p className={`text-xs mt-1 ${c.noteColor}`}>{c.note}</p>
          <div className="h-1.5 rounded-full bg-bg-input overflow-hidden mt-3">
            <div className={`h-full rounded-full ${c.barColor}`} style={{ width: `${Math.min(100, c.barPct)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}