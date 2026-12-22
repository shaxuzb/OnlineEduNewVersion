export interface AdminUserSummary {
  id: number;
  userName: string | null;
  fullName: string | null;
  phoneNumber: string | null;
  currentTariffText?: string | null;
}

export interface AdminUserPage {
  count: number;
  results: AdminUserSummary[];
}

export interface AdminUserDetail {
  id: number;
  userName: string | null;
  phoneNumber: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  lastAccessTime: string | null;
  createdDate: string | null;
  region: string | null;
  role: string | null;
  state: string | null;
  /** 1 is active, anything else is blocked. */
  stateId: number;
}

export interface AdminSubscription {
  id: number;
  planId: number;
  tier: string;
  tierCode: string;
  periodDurationValue: number;
  periodDurationUnit: string;
  planPrice: number;
  startAt: string;
  endAt: string;
  statusId: number;
  status: string;
  isActiveNow: boolean;
}

export interface AdminPlan {
  id: number;
  price: number;
  periodDurationValue: number;
  periodDurationUnit: string;
  tier: string;
  tierCode: string;
}
