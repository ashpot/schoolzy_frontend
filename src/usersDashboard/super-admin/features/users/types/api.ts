// Shapes verified with real probe reports.
export interface ApiUser {
  id: number; // NOT unique across schools
  tenant_uuid: string;
  full_name: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  username: string;
  email: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  school_name: string;
  school_code: string | null;
  school_email: string | null;
  school_phone: string | null;
  school_subscription_plan: string | null;
  date_of_last_login: string | null;
  date_joined: string;
  status: string; // says "Active" even for locked users
  is_active: boolean;
  is_locked: boolean;
}

export interface ApiUsersSummary {
  total_users: number;
  total_active_users: number;
  total_locked_accounts: number;
  total_recently_added_users: number;
}

export interface ApiUsersResponse {
  success: boolean;
  data: {
    summary: ApiUsersSummary; // global: ignores search and filters
    filters: { schools: { tenant_uuid: string; name: string; code: string | null }[] };
    pagination: {
      count: number;
      page: number;
      page_size: number; // max 100
      total_pages: number;
      has_next: boolean;
      has_previous: boolean;
      results: ApiUser[];
    };
  };
}

// GET platform/users/<tenant_uuid>/<id>/  (404 body: { detail })
export interface ApiUserProfile {
  id: number;
  tenant_uuid: string;
  school_name: string;
  school_code: string | null;
  school_email: string | null;
  school_phone: string | null;
  school_plan: string | null;
  full_name: string; // can be "" (see the doc example)
  first_name: string;
  middle_name: string | null;
  last_name: string;
  username: string;
  email: string | null; // can be null
  phone: string | null;
  role: string;
  city: string | null;
  state: string | null;
  country: string | null;
  status: string;
  is_active: boolean;
  is_locked: boolean;
  last_login: string | null;
  date_joined: string;
  photo: string | null;
}

export interface ApiProfileResponse {
  success: boolean;
  data: ApiUserProfile;
}

// POST login-as -> 201. The token is one-time.
export interface ApiLoginAsResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    session_uuid: string;
    expires_at: string;
    school_domain: string;
    user: { id: number; full_name: string; email: string | null; role: string };
  };
}

// activate / deactivate -> 200, delete -> 200 (with data.deleted_user), end session -> 200
export interface ApiUserActionResponse {
  success: boolean;
  data: { message: string; user_id?: number; is_active?: boolean };
}