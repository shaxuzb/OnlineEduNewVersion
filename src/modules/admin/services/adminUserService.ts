import { $axiosPrivate } from "@/src/services/api/AxiosService";
import type {
  AdminPlan,
  AdminSubscription,
  AdminUserDetail,
  AdminUserPage,
} from "../types";
import { toDateParam } from "../utils/adminFormat";

const PAGE_SIZE = 20;

const toList = <T>(data: unknown): T[] => {
  if (Array.isArray(data)) return data as T[];
  const results = (data as { results?: unknown } | null)?.results;
  return Array.isArray(results) ? (results as T[]) : [];
};

/** The requests of the admin panel's students page. */
export const adminUserService = {
  search: async (search: string, page: number): Promise<AdminUserPage> => {
    const { data } = await $axiosPrivate.get("/users", {
      params: { search, pageToken: page, pageSize: PAGE_SIZE },
    });
    return { count: Number(data?.count) || 0, results: toList(data) };
  },

  getUser: async (userId: number): Promise<AdminUserDetail> => {
    const { data } = await $axiosPrivate.get(`/users/${userId}`);
    return data;
  },

  getSubscriptions: async (userId: number): Promise<AdminSubscription[]> => {
    const { data } = await $axiosPrivate.get(`/users/${userId}/subscriptions`);
    return toList(data);
  },

  getPlans: async (): Promise<AdminPlan[]> => {
    const { data } = await $axiosPrivate.get("/subscription-plan");
    return toList(data);
  },

  /** Starts today; the server works the end out from the plan's period. */
  grantPlan: async (userId: number, planId: number) => {
    await $axiosPrivate.post(`/users/${userId}/subscriptions`, {
      planId,
      startAt: toDateParam(new Date()),
      endAt: "",
      replaceOverlapping: true,
    });
  },

  resetDevice: async (userId: number) => {
    await $axiosPrivate.post(`/account/reset-device/${userId}`);
  },

  block: async (userId: number) => {
    await $axiosPrivate.delete(`/users/${userId}`);
  },

  activate: async (userId: number) => {
    await $axiosPrivate.put("/users/activate", undefined, {
      params: { id: userId },
    });
  },
};
