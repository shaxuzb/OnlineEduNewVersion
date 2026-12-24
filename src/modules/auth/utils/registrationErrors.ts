import {
  getApiFieldErrors,
  getApiMessage,
  getApiStatus,
} from "@/src/services/api/apiError";

export type CredentialsError = {
  userName?: string;
  password?: string;
  /** Not about one of the fields on the screen. */
  form?: string;
};

const ABOUT_LOGIN = /login|user\s?name|foydalanuvchi nomi/i;

/** Where on the login step the server's refusal belongs. */
export const getCredentialsError = (error: unknown): CredentialsError => {
  const fields = getApiFieldErrors(error);
  if (fields.username || fields.password) {
    return { userName: fields.username, password: fields.password };
  }

  const message = getApiMessage(error);
  if (message) {
    return ABOUT_LOGIN.test(message)
      ? { userName: message }
      : { form: message };
  }

  const status = getApiStatus(error);
  if (status === 409) {
    return {
      form: "Bu login, telefon raqam yoki qurilma bilan avval ro‘yxatdan o‘tilgan",
    };
  }
  return {
    form:
      status === undefined
        ? "Internet aloqasini tekshirib, qaytadan urinib ko‘ring"
        : "Ro‘yxatdan o‘tib bo‘lmadi. Birozdan so‘ng qaytadan urinib ko‘ring",
  };
};
