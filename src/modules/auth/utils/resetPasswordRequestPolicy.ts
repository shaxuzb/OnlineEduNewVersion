import { getApiStatus } from "@/src/services/api/apiError";

export const shouldTreatResetRequestAsAlreadySent = (error: unknown) =>
  getApiStatus(error) === 400;
