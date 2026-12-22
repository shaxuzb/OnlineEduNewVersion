import { $axiosPrivate } from "@/src/services/api/AxiosService";

export const accountService = {
  deleteMyAccount: async () => {
    await $axiosPrivate.delete("/account/my-account");
  },
};
