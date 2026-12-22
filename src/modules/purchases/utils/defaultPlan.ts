import type { SubscriptionPlan } from "@/src/types";

/** Premium is always offered first; without it, the last tier. */
export const getDefaultPlanIndex = (
  plans: Pick<SubscriptionPlan, "code">[],
): number => {
  const premium = plans.findIndex(
    (plan) => plan.code?.toUpperCase() === "PREMIUM",
  );
  return premium >= 0 ? premium : Math.max(0, plans.length - 1);
};
