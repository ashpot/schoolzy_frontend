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