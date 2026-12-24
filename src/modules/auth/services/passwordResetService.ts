import { $axiosBase } from "@/src/services/api/AxiosService";

export const passwordResetService = {
  request: async (phone: string) => {
    await $axiosBase.post("account/password-reset/request", { phone });
  },

  /** Only what the server knows: the repeated password is checked in the form. */
  confirm: async ({
    phone,
    code,
    newPassword,
  }: {
    phone: string;
    code: string;
    newPassword: string;
  }) => {
    await $axiosBase.post("account/password-reset/confirm", {
      phone,
      code,
      newPassword,
    });
  },
};
