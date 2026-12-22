import type { AdminPlan } from "../types";

export interface PlanTier {
  code: string;
  name: string;
  plans: AdminPlan[];
}

/** Plans under their tier, the cheapest first, in the server's tier order. */
export const groupPlansByTier = (plans: AdminPlan[]): PlanTier[] => {
  const tiers = new Map<string, PlanTier>();
  plans.forEach((plan) => {
    const tier = tiers.get(plan.tierCode);
    if (tier) tier.plans.push(plan);
    else {
      tiers.set(plan.tierCode, {
        code: plan.tierCode,
        name: plan.tier,
        plans: [plan],
      });
    }
  });
  return [...tiers.values()].map((tier) => ({
    ...tier,
    plans: [...tier.plans].sort((a, b) => a.price - b.price),
  }));
};
