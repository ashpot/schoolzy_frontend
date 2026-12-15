import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { TrendPoint } from "../../types/summary";

interface Props {
  data: TrendPoint[];
  subtitle: string;
  hasRecords: boolean;
}

export default function WeeklyTrendChart({ data, subtitle, hasRecords }: Props) {
  return (
    <div className="bg-white rounded-2xl card-shadow p-6">
      <h3 className="section-title">Weekly Attendance Trend</h3>
      <p className="text-xs text-text-muted mt-0.5 mb-4">
        {subtitle}
        {!hasRecords && " · No attendance recorded yet"}
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-line02)" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="var(--color-text-muted)" />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="var(--color-text-muted)" unit="%" />
          <Tooltip formatter={(v) => `${v}%`} />
          <Line type="monotone" dataKey="rate" name="Attendance" stroke="var(--color-brand-primary)" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}