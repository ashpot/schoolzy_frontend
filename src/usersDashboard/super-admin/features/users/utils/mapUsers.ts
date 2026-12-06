import type { ApiUser, ApiUsersResponse } from "../types/api";
import type { PlatformUser, SchoolOption, UserKind, UserStatus, UsersPage } from "../types";

// The `status` string is "Active" even for locked users, so the flags decide.
const userStatus = (u: ApiUser): UserStatus => (u.is_locked ? "Locked" : u.is_active ? "Active" : "Inactive");

const place = (u: ApiUser) => [u.city, u.state].filter(Boolean).join(", ") || null;

export const mapUser = (kind: UserKind, u: ApiUser): PlatformUser => ({
  id: `${u.tenant_uuid}:${u.id}`,
  tenantUuid: u.tenant_uuid,
  kind,
  name: u.full_name || u.username,
  username: u.username,
  email: u.email,
  phone: u.phone,
  school: u.school_name,
  location: place(u),
  status: userStatus(u),
  lastLogin: u.date_of_last_login,
  createdAt: u.date_joined,
  plan: u.school_subscription_plan,
});

// School names repeat (three "Greenfield Academy"), so duplicates get a short id.
function mapSchoolOptions(schools: ApiUsersResponse["data"]["filters"]["schools"]): SchoolOption[] {
  const counts = new Map<string, number>();
  schools.forEach((s) => counts.set(s.name, (counts.get(s.name) ?? 0) + 1));
  return schools.map((s) => ({
    value: s.tenant_uuid,
    label: (counts.get(s.name) ?? 0) > 1 ? `${s.name} (${s.code ?? s.tenant_uuid.slice(0, 6)})` : s.name,
  }));
}

export function mapUsersPage(kind: UserKind, res: ApiUsersResponse): UsersPage {
  const { summary, filters, pagination } = res.data;
  return {
    users: pagination.results.map((u) => mapUser(kind, u)),
    summary: {
      total: summary.total_users ?? 0,
      active: summary.total_active_users ?? 0,
      locked: summary.total_locked_accounts ?? 0,
      recent: summary.total_recently_added_users ?? 0,
    },
    schools: mapSchoolOptions(filters?.schools ?? []),
    total: pagination.count ?? 0,
    totalPages: pagination.total_pages ?? 0,
  };
}