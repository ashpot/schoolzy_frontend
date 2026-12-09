import type { ApiUser, ApiUserProfile, ApiUsersResponse } from "../types/api";
import type { PlatformUser, SchoolOption, UserKind, UserStatus, UsersPage } from "../types";

// The `status` string is "Active" even for locked users, so the flags decide.
// (Deactivate sets is_active=false AND is_locked=true, so "Locked" means deactivated.)
export const flagsToStatus = (isActive: boolean, isLocked: boolean): UserStatus =>
  isLocked ? "Locked" : isActive ? "Active" : "Inactive";

const place = (city: string | null, state: string | null) => [city, state].filter(Boolean).join(", ") || null;

export const mapUser = (kind: UserKind, u: ApiUser): PlatformUser => ({
  id: `${u.tenant_uuid}:${u.id}`,
  rawId: u.id,
  tenantUuid: u.tenant_uuid,
  kind,
  name: u.full_name || u.username,
  username: u.username,
  email: u.email ?? "",
  phone: u.phone,
  school: u.school_name,
  location: place(u.city, u.state),
  status: flagsToStatus(u.is_active, u.is_locked),
  lastLogin: u.date_of_last_login,
  createdAt: u.date_joined,
  plan: u.school_subscription_plan,
});

// Fresh profile data over the list row (the profile has fields the row lacks or has stale).
export const mergeProfile = (user: PlatformUser, p: ApiUserProfile): PlatformUser => ({
  ...user,
  name: p.full_name || p.username || user.name,
  username: p.username || user.username,
  email: p.email ?? user.email,
  phone: p.phone ?? user.phone,
  school: p.school_name || user.school,
  plan: p.school_plan ?? user.plan,
  location: place(p.city, p.state) ?? user.location,
  status: flagsToStatus(p.is_active, p.is_locked),
  lastLogin: p.last_login,
  createdAt: p.date_joined || user.createdAt,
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