import DeviceInfo from "react-native-device-info";
import { $axiosBase } from "@/src/services/api/AxiosService";

interface RegistrationPayload {
  firstName: string;
  lastName: string;
  middleName: string;
  phoneNumber: string;
  email: string;
  userName: string;
  password: string;
  confirmPassword: string;
  /** The code the user confirmed with `sms/verify`, sent again for the server to check. */
  smsCode: string;
}

/** `sms/verify` answers 2xx; a body of `false` (or `{ success: false }`) means a wrong code. */
export const isSmsVerified = (data: unknown) => {
  if (data === false) return false;
  if (data && typeof data === "object") {
    const body = data as { success?: unknown; isVerified?: unknown };
    if (body.success === false || body.isVerified === false) return false;
  }
  return true;
};

const requestRegistrationCode = async (phone: string) => {
  await $axiosBase.post("account/register/request", { phone });
};

export const registrationService = {
  register: async (payload: RegistrationPayload) => {
    await $axiosBase.post("account/register", {
      ...payload,
      uniqueId: (await DeviceInfo.getUniqueId()).toString(),
    });
  },

  /** Unlike the plain `sms/send`, refuses a number that has an account. */
  sendSms: requestRegistrationCode,

  /** Resolves true when the code is right; a wrong code rejects or returns false. */
  verifySms: async (phone: string, code: string) => {
    const { data } = await $axiosBase.post("/sms/verify", { phone, code });
    return isSmsVerified(data);
  },

  resendSms: requestRegistrationCode,
};
