export interface StudentDetails {
  name: string;
  className: string;
  admissionNumber: string;
  currentClass: string;
  formTeacher: string;
}

// One row per subject-teacher assignment (verified: the same subject repeats per teacher).
export interface Subject {
  id: string;
  name: string;
  teacher: string;
}

export interface StudentDashboardResponse {
  profile: {
    id: number;
    first_name: string;
    last_name: string;
    middle_name: string | null;
    full_name: string;
    email: string | null;
    phone: string | null;
    admission_number: string | null;
    photo: string;
    sex: string | null;
    status: string;
    class_group: string | null;
  };
  class_group: {
    id: number;
    name: string;
    class: string;
    section: string;
    teacher: { id: number; full_name: string; email: string | null; phone: string | null; photo: string } | null;
  } | null;
  subjects: { id: number; subject_id: number; subject: string; teacher_id: number; teacher_name: string }[];
}