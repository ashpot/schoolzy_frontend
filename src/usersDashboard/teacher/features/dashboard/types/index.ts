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

// Verified with a real response (keys are Django-style double-underscore paths).
export interface AssignedClass {
  id: number;
  class_group_id: number;
  class_group__name: string;
  class_group__parent_class__name: string;
  class_group__parent_class__section__title: string;
}

export interface AssignedSubject {
  id: number;
  subject_id: number;
  subject__name: string;
  class_group_id: number;
  class_group__name: string;
  class_group__parent_class__name: string;
  class_group__parent_class__section__title: string;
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
  assigned_classes: AssignedClass[];
  assigned_subjects: AssignedSubject[];
}