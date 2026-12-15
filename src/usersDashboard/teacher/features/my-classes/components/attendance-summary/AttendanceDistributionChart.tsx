import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import type { DistributionSlice } from "../../types/summary";

const COLORS: Record<DistributionSlice["name"], string> = {
  Present: "var(--color-brand-primary)",
  Absent: "var(--color-danger)",
  Late: "var(--color-warning)",
};

interface Props {
  slices: DistributionSlice[];
  rate: number;
  hasRecords: boolean;
}

export default function AttendanceDistributionChart({ slices, rate, hasRecords }: Props) {
  return (
    <div className="bg-white rounded-2xl card-shadow p-6">
      <h3 className="section-title">Attendance Distribution</h3>
      <p className="text-xs text-text-muted mt-0.5 mb-2">Present · Absent · Late breakdown</p>

      {hasRecords ? (
        <div className="relative">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={slices} dataKey="count" nameKey="name" innerRadius={60} outerRadius={85} paddingAngle={2}>
                {slices.map((s) => <Cell key={s.name} fill={COLORS[s.name]} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex-center flex-col pointer-events-none">
            <span className="text-xl font-bold text-brand-primary">{rate}%</span>
            <span className="text-xs text-text-muted">Overall Rate</span>
          </div>
        </div>
      ) : (
        <div className="h-[200px] flex-center text-center text-body-small text-text-secondary">
          No attendance has been recorded for this term yet.
        </div>
      )}

      <div className="space-y-2 mt-3">
        {slices.map((s) => (
          <div key={s.name} className="flex items-center justify-between text-body-small">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ background: COLORS[s.name] }} />
              <span className="text-text-secondary">{s.name}</span>
            </div>
            <span className="font-medium text-text-primary">{s.count} · {s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}