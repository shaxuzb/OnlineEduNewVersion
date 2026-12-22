import { getApiStatus } from "@/src/services/api/apiError";

export const shouldContinueRegistrationAfterSmsError = (error: unknown) =>
  getApiStatus(error) === 400;
