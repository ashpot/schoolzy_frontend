export interface RawStudentDashboard {
  class_group: { id: number; name: string } | null;
}

export interface RawClassmate {
  id: number;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  sex: string | null;
  role: string;
  is_active: boolean;
  photo: string | null;
  class_group: { id: number; name: string } | null;
}

export interface Classmate {
  id: string;
  name: string;
  gender: "Male" | "Female" | "";
  photo: string | null;
  isCurrentUser: boolean;
}

export interface MyClassInfo {
  classGroupId: number;
  className: string;
}