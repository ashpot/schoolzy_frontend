export interface Child {
  id: string;
  admissionNo: string;
  fullName: string;
  gender: string | null; // the API has no gender on children
  class: string;
}

export interface ParentDetails {
  name: string;
  gender: string | null; // sex can be null
  email: string;
  phone: string;
  status: string;
}

export interface ParentDashboardChild {
  id: number;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  full_name: string;
  admission_number: string | null;
  photo: string;
  class_group: string | number | null;
  status: string;
}

export interface ParentDashboardResponse {
  profile: {
    id: number;
    first_name: string;
    last_name: string;
    middle_name: string | null;
    full_name: string;
    email: string | null;
    phone: string | null;
    photo: string;
    sex: string | null;
    status: string;
  };
  children: ParentDashboardChild[];
}