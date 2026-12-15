export interface RawAssignedClass {
  id: number;
  class_group_id: number;
  class_group__name: string;
}

export interface RawTeacherDashboard {
  assigned_classes?: RawAssignedClass[];
}

export interface RawClassStudent {
  id: number;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  sex: string | null;
  admission_number: string | null;
  role: string;
  photo: string | null;
  class_group: { id: number; name: string } | null;
}

export interface RawTerm {
  id: number;
  name: string;
  is_active: boolean;
  start_date: string;
  end_date: string;
  session: number;
}

export interface RawAttendanceSummary {
  class_group: { id: number; name: string };
  term: { id: number; name: string; start_date: string; end_date: string };
  summary: {
    total_students: number;
    total_records: number;
    total_present: number;
    total_absent: number;
    total_late: number;
    attendance_rate: number;
    previous_term_rate: number;
    attendance_rate_change: number;
    trend_direction: string;
  };
  weekly_trend: { week: number; label: string; attendance_rate: number; total_records: number }[];
  distribution: { name: string; value: number; count: number }[];
  students: {
    student_id: number;
    student_name: string;
    total_present: number;
    total_absent: number;
    total_late: number;
    total_records: number;
    attendance_percentage: number;
    status: string;
  }[];
}