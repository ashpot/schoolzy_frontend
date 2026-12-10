import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { ApiError, apiFetch } from "@/super-admin-auth/apiClient";
import { USERS_ENDPOINTS } from "../api";
import type { ConfirmUserAction, ImpersonationSession, PlatformUser } from "../types";
import type { ApiLoginAsResponse, ApiProfileResponse, ApiUserActionResponse } from "../types/api";
import { mergeProfile } from "../utils/mapUsers";
import { usersKey } from "./useUsers";

const PROFILE_KEY = ["sa-user-profile"] as const;

const refresh = (qc: QueryClient, user: PlatformUser) => {
  qc.invalidateQueries({ queryKey: usersKey(user.kind) });
  qc.invalidateQueries({ queryKey: PROFILE_KEY });
};

// The reset endpoint returned 500 (SMTP error) in testing, so 5xx gets a readable message.
function friendly(action: ConfirmUserAction, e: unknown): Error {
  if (e instanceof ApiError && e.status >= 500) {
    return new Error(
      action === "reset"
        ? "The email service is unavailable right now. Try again later."
        : "The server couldn't complete this. Try again in a moment."
    );
  }
  return e instanceof Error ? e : new Error("Request failed");
}

// LIVE: GET /platform/users/<tenant_uuid>/<id>/
export const useUserProfile = (user: PlatformUser) =>
  useQuery({
    queryKey: [...PROFILE_KEY, user.tenantUuid, user.rawId],
    queryFn: async () => {
      const res = await apiFetch<ApiProfileResponse>(USERS_ENDPOINTS.PROFILE(user.tenantUuid, user.rawId));
      return mergeProfile(user, res.data);
    },
    staleTime: 15_000,
    retry: (count, err) => !(err instanceof ApiError && err.status < 500) && count < 2,
  });

interface ActionVars {
  user: PlatformUser;
  action: ConfirmUserAction;
}

// LIVE: reset (POST), deactivate (POST), activate (POST), delete (DELETE)
export const useUserAction = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, ActionVars>({
    mutationFn: async ({ user, action }) => {
      const { tenantUuid, rawId } = user;
      try {
        if (action === "delete") {
          await apiFetch<ApiUserActionResponse>(USERS_ENDPOINTS.DELETE(tenantUuid, rawId), { method: "DELETE" });
          return;
        }
        const url = {
          reset: USERS_ENDPOINTS.RESET_PASSWORD,
          deactivate: USERS_ENDPOINTS.DEACTIVATE,
          activate: USERS_ENDPOINTS.ACTIVATE,
        }[action](tenantUuid, rawId);
        await apiFetch<unknown>(url, { method: "POST" }); // reset's 201 body is undocumented
      } catch (e) {
        throw friendly(action, e);
      }
    },
    onSuccess: (_d, { user }) => refresh(qc, user),
  });
};

// LIVE: POST login-as. The token is one-time and lives only in component state, never in the query cache.
export const useLoginAs = () =>
  useMutation<ImpersonationSession, Error, { user: PlatformUser; reason: string }>({
    mutationFn: async ({ user, reason }) => {
      const res = await apiFetch<ApiLoginAsResponse>(USERS_ENDPOINTS.LOGIN_AS(user.tenantUuid, user.rawId), {
        method: "POST",
        body: { reason },
      });
      return {
        token: res.data.token,
        sessionUuid: res.data.session_uuid,
        expiresAt: res.data.expires_at,
        domain: res.data.school_domain,
        userName: res.data.user.full_name || user.name,
      };
    },
  });

// LIVE: POST impersonation/<session_uuid>/end/ (normal platform token)
export const useEndImpersonation = () =>
  useMutation<void, Error, string>({
    mutationFn: async (sessionUuid) => {
      await apiFetch<unknown>(USERS_ENDPOINTS.END_IMPERSONATION(sessionUuid), { method: "POST" });
    },
  });