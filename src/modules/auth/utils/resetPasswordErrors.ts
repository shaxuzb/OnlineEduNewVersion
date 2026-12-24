import {
  getApiFieldErrors,
  getApiMessage,
  getApiStatus,
} from "@/src/services/api/apiError";

export type ResetPasswordError = {
  code?: string;
  newPassword?: string;
  /** Not about one of the fields on the screen. */
  form?: string;
};

const ABOUT_CODE = /\b(kod|code|sms)/i;

const OFFLINE = "Internet aloqasini tekshirib, qaytadan urinib ko‘ring";

/** Why the code was not sent; shown under the phone field. */
export const getCodeRequestError = (error: unknown): string =>
  getApiMessage(error) ??
  (getApiStatus(error) === undefined
    ? OFFLINE
    : "SMS yuborib bo‘lmadi. Birozdan so‘ng qaytadan urinib ko‘ring");

/** Where on the new password step the server's refusal belongs. */
export const getResetPasswordError = (error: unknown): ResetPasswordError => {
  const fields = getApiFieldErrors(error);
  if (fields.code || fields.newpassword) {
    return { code: fields.code, newPassword: fields.newpassword };
  }

  const message = getApiMessage(error);
  if (message) {
    return ABOUT_CODE.test(message) ? { code: message } : { form: message };
  }
  return {
    form:
      getApiStatus(error) === undefined
        ? OFFLINE
        : "Parolni saqlab bo‘lmadi. Birozdan so‘ng qaytadan urinib ko‘ring",
  };
};
