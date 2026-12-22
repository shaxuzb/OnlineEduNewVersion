import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { getApiMessage } from "@/src/services/api/apiError";
import { adminUserService } from "../services/adminUserService";

const adminUserKeys = {
  detail: (userId: number) => ["admin", "user", userId] as const,
  subscriptions: (userId: number) =>
    ["admin", "user", userId, "subscriptions"] as const,
  plans: ["admin", "plans"] as const,
};

export const useAdminUser = (userId: number) =>
  useQuery({
    queryKey: adminUserKeys.detail(userId),
    queryFn: () => adminUserService.getUser(userId),
  });

export const useAdminSubscriptions = (userId: number) =>
  useQuery({
    queryKey: adminUserKeys.subscriptions(userId),
    queryFn: () => adminUserService.getSubscriptions(userId),
  });

export const useAdminPlans = () =>
  useQuery({
    queryKey: adminUserKeys.plans,
    queryFn: adminUserService.getPlans,
    staleTime: 5 * 60 * 1000,
  });

const useAdminAction = <TValue = void>(
  userId: number,
  action: (value: TValue) => Promise<void>,
  successText: string,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: () => {
      Toast.show({ type: "success", text1: successText });
      // Covers the subscriptions too: their key starts the same way.
      return queryClient.invalidateQueries({
        queryKey: adminUserKeys.detail(userId),
      });
    },
    onError: (error) =>
      Toast.show({
        type: "error",
        text1: "Amal bajarilmadi",
        text2: getApiMessage(error) ?? "Qayta urinib ko‘ring.",
      }),
  });
};

export const useResetDevice = (userId: number) =>
  useAdminAction(
    userId,
    () => adminUserService.resetDevice(userId),
    "Qurilma tiklandi",
  );

export const useSetUserActive = (userId: number) =>
  useAdminAction<boolean>(
    userId,
    (active) =>
      active
        ? adminUserService.activate(userId)
        : adminUserService.block(userId),
    "Foydalanuvchi holati o‘zgardi",
  );

export const useGrantPlan = (userId: number) =>
  useAdminAction<number>(
    userId,
    (planId) => adminUserService.grantPlan(userId, planId),
    "Tarif berildi",
  );
