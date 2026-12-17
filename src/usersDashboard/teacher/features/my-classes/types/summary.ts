export interface TermOption {
  value: string;
  label: string;
  isActive: boolean;
}

export interface SummaryStats {
  rate: number;
  change: number;
  totalStudents: number;
  totalRecords: number;
  present: number;
  absent: number;
  late: number;
  presentPct: number;
  absentPct: number;
  latePct: number;
}

export interface TrendPoint {
  label: string;
  rate: number;
}

export interface DistributionSlice {
  name: "Present" | "Absent" | "Late";
  count: number;
  pct: number;
}

export interface StudentRow {
  id: string;
  name: string;
  present: number;
  absent: number;
  late: number;
  percent: number;
  status: string;
}

export interface AttendanceSummary {
  className: string;
  termName: string;
  termRange: string;
  hasRecords: boolean;
  stats: SummaryStats;
  trend: TrendPoint[];
  distribution: DistributionSlice[];
  students: StudentRow[];
}