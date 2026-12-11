export interface TeacherDetails {
  name: string;
  role: string;
  classAssigned: string;
  email: string;
  phone: string;
  employmentNumber: string;
  status: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  classes: string[];
}

export interface TeacherDashboardResponse {
  profile: {
    id: number;
    first_name: string;
    last_name: string;
    middle_name: string | null;
    full_name: string;
    email: string | null;
    phone: string | null;
    employment_number: string | null;
    photo: string;
    sex: string | null;
    status: string;
  };
  // TODO: item shapes unconfirmed (the doc only shows []). Mapped defensively in utils/mapDashboard.ts.
  assigned_classes: unknown[];
  assigned_subjects: unknown[];
}