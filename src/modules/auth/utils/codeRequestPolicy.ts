import { getApiStatus } from "@/src/services/api/apiError";

/**
 * The server refuses a second SMS for a while. When the first one went to this
 * very number, the code is on the phone and the user may go on. Every other
 * refusal (the number is taken, unknown, wrong) stays on the phone step.
 */
export const isCodeAlreadySent = (
  error: unknown,
  phone: string,
  codeSentTo: string,
) => {
  const status = getApiStatus(error);
  return phone === codeSentTo && (status === 400 || status === 429);
};
