import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { Tone } from "@/usersDashboard/super-admin/shared/utils/tones";

export type UserKind = "admin" | "teacher" | "parent" | "student";
export type UserStatus = "Active" | "Inactive" | "Locked";
export type UserStatusFilter = "All" | "Locked";
export type UserAction = "view" | "login" | "reset" | "deactivate" | "activate" | "delete" | "email";
export type ConfirmUserAction = Extract<UserAction, "reset" | "deactivate" | "activate" | "delete">;

export interface PlatformUser {
  id: string; // `${tenantUuid}:${rawId}` (the API id repeats across schools)
  rawId: number; // the API id, always paired with tenantUuid in URLs
  tenantUuid: string;
  kind: UserKind;
  name: string;
  username: string;
  email: string; // "" when the user has none
  phone: string | null;
  school: string;
  location: string | null;
  status: UserStatus;
  lastLogin: string | null; // ISO datetime, null = never
  createdAt: string; // ISO datetime
  plan: string | null; // the school's plan
}

export interface ImpersonationSession {
  token: string | null; // one-time: cleared as soon as the school site is opened
  sessionUuid: string;
  expiresAt: string;
  domain: string;
  userName: string;
}

export interface UsersSummary {
  total: number;
  active: number;
  locked: number;
  recent: number;
}

export interface SchoolOption {
  value: string; // tenant_uuid
  label: string;
}

export interface UsersPage {
  users: PlatformUser[];
  summary: UsersSummary;
  schools: SchoolOption[];
  total: number;
  totalPages: number;
}

export interface UsersQuery {
  kind: UserKind;
  search: string;
  school: string; // tenant_uuid, "" = all
  status: UserStatusFilter;
  page: number;
  pageSize: number;
}

export interface UserStat {
  key: string;
  icon: LucideIcon;
  tone: Tone;
  label: string;
  value: number;
  hint?: string;
}

export interface ColumnDef {
  key: string;
  header: string;
  render: (u: PlatformUser) => ReactNode;
}

export interface UsersPageConfig {
  kind: UserKind;
  noun: string; // "teachers"
  searchPlaceholder: string;
  columns: ColumnDef[];
  stats: (summary: UsersSummary) => UserStat[];
  pageSize: number;
  minTableWidth: string; // tailwind class, e.g. "min-w-[1000px]"
  canEmail: boolean; // only School Admins can be emailed
  canInvite: boolean; // only the School Admins page has the invite button
}