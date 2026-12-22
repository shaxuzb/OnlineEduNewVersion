import { useCallback } from "react";
import { alertService } from "@/src/components/alert/alertService";
import { getApiMessage } from "@/src/services/api/apiError";
import { SubscriptionPlanOption } from "@/src/types";
import { useSubscriptionAvailabilityMutation } from "./useSubscriptionAvailabilityMutation";

/**
 * Asks the server whether this period can be bought now, on top of the current
 * plan too, and goes on. Otherwise shows the server's own reason.
 */
export const useStartPurchase = () => {
  const { mutate, isPending } = useSubscriptionAvailabilityMutation();

  const start = useCallback(
    (
      item: SubscriptionPlanOption,
      onAvailable: () => void,
      /** Runs before the reason is shown, for example to close a modal. */
      showReason: (show: () => void) => void = (show) => show(),
    ) => {
      const refuse = (description: string, isError = false) =>
        showReason(() =>
          alertService.open({
            type: isError ? "error" : "warning",
            title: isError ? undefined : "Hozir sotib bo‘lmaydi",
            description,
            showCancel: false,
            okText: "Tushunarli",
          }),
        );

      mutate(item.id, {
        onSuccess: (result) => {
          if (result.isAvailable) onAvailable();
          else {
            refuse(
              result.reason?.uz ||
                "Bu muddatni hozircha sotib olib bo‘lmaydi. Boshqa muddatni tanlab ko‘ring.",
            );
          }
        },
        onError: (error) =>
          refuse(
            getApiMessage(error) ??
              "Internet aloqasini tekshirib, qayta urinib ko‘ring.",
            true,
          ),
      });
    },
    [mutate],
  );

  return { start, isPending };
};
