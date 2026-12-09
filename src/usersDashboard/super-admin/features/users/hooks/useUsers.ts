import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { ApiError } from "@/super-admin-auth/apiClient";
import type { UserKind, UsersQuery } from "../types";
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

// Still mocked: the API doc has no endpoint for these two.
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