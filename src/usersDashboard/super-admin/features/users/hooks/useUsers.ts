import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError } from "@/super-admin-auth/apiClient";
import type { ConfirmUserAction, UserKind, UsersQuery } from "../types";
import { mockDelay } from "../utils/mockDelay";
import { fetchUsersPage } from "./fetchUsers";

export const usersKey = (kind: UserKind) => ["sa-users", kind] as const;

// LIVE: GET /platform/users/. The previous page stays on screen while the next one loads,
// but never across roles (a teacher list must not flash while admins load).
export const useUsers = (q: UsersQuery) =>
  useQuery({
    queryKey: [...usersKey(q.kind), q.search, q.school, q.status, q.page, q.pageSize],
    queryFn: () => fetchUsersPage(q),
    staleTime: 30_000,
    placeholderData: (prev, prevQuery) => (prevQuery?.queryKey[1] === q.kind ? prev : undefined),
    retry: (count, err) => !(err instanceof ApiError && err.status === 401) && count < 2,
  });

// Calls below are still mocked: the API doc has no endpoint for them.
// Per-user endpoints will need tenant_uuid AND id (the id repeats across schools).
interface ActionVars {
  id: string; // `${tenantUuid}:${rawId}`
  action: ConfirmUserAction;
}

export const useUserAction = (_kind: UserKind) =>
  useMutation<void, Error, ActionVars>({
    mutationFn: async () => {
      // TODO: Replace with actual API call (login-as, reset-password, activate, deactivate)
      // "login" must return a short-lived, audited token and open the school's site in a new tab.
      await mockDelay(700);
    },
  });

export const useSendUserEmail = () =>
  useMutation<void, Error, { id: string; subject: string; message: string }>({
    mutationFn: async () => {
      // TODO: Replace with actual API call
      await mockDelay(800);
    },
  });

interface InviteVars {
  fullName: string;
  email: string;
  schoolId: string;
  schoolName: string;
}

export const useInviteAdmin = () =>
  useMutation<void, Error, InviteVars>({
    mutationFn: async () => {
      // TODO: Replace with actual API call
      await mockDelay(900);
    },
  });