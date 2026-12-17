// "unmarked" is client-only; the backend only knows Present / Absent / Late
export type AttendanceStatus = "present" | "absent" | "late" | "unmarked";
export type ApiAttendanceStatus = "Present" | "Absent" | "Late";

export interface AttendanceStudent {
  id: string;
  name: string;
  admNo: string;
  photo: string | null;
  status: AttendanceStatus;
}

export interface AttendanceSession {
  classGroupId: string;
  className: string;
  date: string; // YYYY-MM-DD, captured when the class was loaded
}

export interface AttendanceDraft extends AttendanceSession {
  marks: Record<string, AttendanceStatus>;
  dirty: boolean;
  search: string;
  page: number;
}

export interface LoadedAttendance {
  students: AttendanceStudent[];
  prefilled: boolean;
}

export interface StudentResponse {
  id: number;
  first_name: string;
  last_name: string;
  admission_number: string | null;
  photo: string | null;
  role: string;
  is_active: boolean;
  class_group: { id: number; name: string } | null;
}

export interface AttendanceRecordResponse {
  id: number;
  status: ApiAttendanceStatus;
  remark: string;
  date: string;
  student: number;
  class_group: number;
  taken_by: number;
}

export interface AttendanceBulkPayload {
  class_group: number;
  date: string;
  attendance: { student: number; status: ApiAttendanceStatus }[];
}

export interface AttendanceBulkResponse {
  message: string;
  count: number;
  attendance: AttendanceRecordResponse[];
}