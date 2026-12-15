import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { mockDelay, mockFetchDetail, mockFetchPlans, mockFetchSubscriptions } from "../data/mockSubscriptions";
import type { Plan, SubAction, Subscription } from "../types";
import { periodMonths } from "../utils/derive";
import { addMonthsIso, daysFromToday, todayIso } from "../utils/format";

// Real calls (commented below) use: apiFetch from "@/super-admin-auth/apiClient"
// and SUBSCRIPTIONS_ENDPOINTS from "../api".

// Still mock data (used by Change Plan). The live plans live in hooks/usePlans.ts under a different key.
export const PLANS_KEY = ["sa-plans"] as const;
export const SUBS_KEY = ["sa-subscriptions"] as const;

export const usePlans = () =>
  useQuery({
    queryKey: PLANS_KEY,
    queryFn: (): Promise<Plan[]> => {
      // TODO: Replace with usePlansLive once Change Plan is migrated
      return mockFetchPlans();
    },
    staleTime: 30_000,
  });

export const useSubscriptions = () =>
  useQuery({
    queryKey: SUBS_KEY,
    queryFn: (): Promise<Subscription[]> => {
      // TODO: Replace with actual API call, then map the response to Subscription[]
      // return mapSubscriptions(await apiFetch(SUBSCRIPTIONS_ENDPOINTS.LIST));
      return mockFetchSubscriptions();
    },
    staleTime: 30_000,
  });

// Usage + payment history load only while a drawer is open.
export const useSubscriptionDetail = (sub: Subscription | null) =>
  useQuery({
    queryKey: [...SUBS_KEY, sub?.id ?? "none", "detail"],
    queryFn: () => {
      // TODO: Replace with actual API call
      // return apiFetch(SUBSCRIPTIONS_ENDPOINTS.DETAIL(sub.id));
      return mockFetchDetail(sub as Subscription);
    },
    enabled: Boolean(sub),
    staleTime: 30_000,
  });

// Mock mutations edit the cached list only (reset on the next refetch).
const patchSubs = (qc: QueryClient, fn: (subs: Subscription[]) => Subscription[]) =>
  qc.setQueryData<Subscription[]>(SUBS_KEY, (old) => (old ? fn(old) : old));

export const useSubscriptionAction = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, { id: string; action: SubAction }>({
    mutationFn: async () => {
      // TODO: Replace with actual API call
      // await apiFetch(SUBSCRIPTIONS_ENDPOINTS.ACTION(id, action), { method: "POST" });
      // (reminder emails the school admin; invoice returns a downloadable invoice)
      await mockDelay(800);
    },
    onSuccess: (_d, { id, action }) => {
      if (action === "reminder") return;
      patchSubs(qc, (subs) =>
        subs.map((s): Subscription => {
          if (s.id !== id) return s;
          if (action === "suspend") return { ...s, status: "Suspended" };
          if (action === "invoice") return { ...s, invoiceGeneratedAt: todayIso() };
          // renew: extend from the current expiry, or from today if it already lapsed
          const base = daysFromToday(s.expires) >= 0 ? s.expires : todayIso();
          return { ...s, expires: addMonthsIso(base, periodMonths(s.billing)), status: "Active", invoiceGeneratedAt: null };
        })
      );
    },
  });
};

export const useChangePlan = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, { id: string; plan: string }>({
    mutationFn: async () => {
      // TODO: Replace with actual API call
      // await apiFetch(SUBSCRIPTIONS_ENDPOINTS.ACTION(id, "change-plan"), { method: "POST", body: { plan } });
      await mockDelay(900);
    },
    onSuccess: (_d, { id, plan }) => {
      const target = (qc.getQueryData<Plan[]>(PLANS_KEY) ?? []).find((p) => p.name === plan);
      patchSubs(qc, (subs) =>
        subs.map((s): Subscription =>
          s.id !== id
            ? s
            : {
                ...s,
                plan,
                amount: target ? (s.billing === "Annual" ? target.yearlyPrice : target.monthlyPrice) : s.amount,
              }
        )
      );
    },
  });
};