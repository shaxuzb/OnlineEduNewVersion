export interface OrderItem {
  id: number;
  userId: number;
  scopeTypeId: number;
  scopeId: number;
  periodDays: number;
  price: number;
  currency: string;
  statusId: number;
  createdAt: string;
  paidAt: null;
  scopeType: string;
  status: string;
  user: string;
}

export interface OrderResponse {
  results: OrderItem[];
  count: number;
}

export interface SubscriptionPlanFeature {
  id: number;
  code: string;
  name: string;
  description: string;
}

export interface SubscriptionPlanOption {
  id: number;
  periodId: number;
  price: number;
  stateId: number;
  periodCode: string;
  canPurchaseTariff: boolean;
  periodDurationValue: number;
  periodDurationUnit: string;
  annualDiscountPercent: number;
  state: string;
}

export interface UserSubscription {
  id: number;
  userId: number;
  planId: number;
  startAt: string;
  endAt: string;
  statusId: number;
  replacedById: number | null;
  sourceOrderId: number;
  createdAt: string;
  user: string;
  userName: string;
  remainingDays: number;
  remainingAmount: number;
  plan: {
    id: number;
    tierId: number;
    periodId: number;
    price: number;
    stateId: number;
    periodCode: string;
    periodDurationValue: number;
    periodDurationUnit: string;
    state: string;
    tier: string;
    tierCode: string;
    subscriptionFeatures: {
      id: number;
      code: string;
      name: string;
      description: string;
    }[];
  };
}

export interface SubscriptionPlan {
  id: number;
  code: string;
  name: string;
  canPurchaseTariff: boolean;
  description: string;
  stateId: number;
  state: string;
  features: SubscriptionPlanFeature[];
  plans: SubscriptionPlanOption[];
}
