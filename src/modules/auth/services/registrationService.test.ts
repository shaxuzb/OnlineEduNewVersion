/// <reference types="jest" />

import { $axiosBase, $axiosPrivate } from "@/src/services/api/AxiosService";
import { isSmsVerified, registrationService } from "./registrationService";

jest.mock("react-native-device-info", () => ({
  getUniqueId: jest.fn().mockResolvedValue("device-id"),
}));

jest.mock("@/src/services/api/AxiosService", () => ({
  $axiosBase: { post: jest.fn() },
  $axiosPrivate: { post: jest.fn() },
}));

const baseApi = $axiosBase as unknown as { post: jest.Mock };
const privateApi = $axiosPrivate as unknown as { post: jest.Mock };

describe("registration service public bootstrap endpoints", () => {
  beforeEach(() => jest.clearAllMocks());

  it("sends the initial registration SMS with the public client", async () => {
    await registrationService.sendSms("test-phone");

    expect(baseApi.post).toHaveBeenCalledWith("account/register/request", {
      phone: "test-phone",
    });
    expect(privateApi.post).not.toHaveBeenCalled();
  });

  it("keeps SMS verification and resend public", async () => {
    baseApi.post.mockResolvedValue({ data: "" });
    await registrationService.verifySms("test-phone", "123456");
    await registrationService.resendSms("test-phone");

    expect(baseApi.post).toHaveBeenCalledWith("/sms/verify", {
      phone: "test-phone",
      code: "123456",
    });
    expect(baseApi.post).toHaveBeenCalledWith("account/register/request", {
      phone: "test-phone",
    });
  });
});

describe("registration", () => {
  beforeEach(() => jest.clearAllMocks());

  it("sends the verified SMS code with the account", async () => {
    baseApi.post.mockResolvedValue({ data: {} });
    await registrationService.register({
      firstName: "A",
      lastName: "B",
      middleName: "",
      phoneNumber: "+998901234567",
      email: "",
      userName: "user_1",
      password: "secret",
      confirmPassword: "secret",
      smsCode: "123456",
    });

    expect(baseApi.post).toHaveBeenCalledTimes(1);
    expect(baseApi.post).toHaveBeenCalledWith(
      "account/register",
      expect.objectContaining({ smsCode: "123456", uniqueId: "device-id" }),
    );
  });

  it("does not retry a rejected registration", async () => {
    baseApi.post.mockRejectedValue({ response: { status: 400 } });
    await expect(
      registrationService.register({
        firstName: "A",
        lastName: "B",
        middleName: "",
        phoneNumber: "+998901234567",
        email: "",
        userName: "user_1",
        password: "secret",
        confirmPassword: "secret",
        smsCode: "123456",
      }),
    ).rejects.toEqual({ response: { status: 400 } });
    expect(baseApi.post).toHaveBeenCalledTimes(1);
  });
});

describe("isSmsVerified", () => {
  it("accepts an empty or positive answer", () => {
    expect(isSmsVerified("")).toBe(true);
    expect(isSmsVerified(true)).toBe(true);
    expect(isSmsVerified({ success: true })).toBe(true);
  });

  it("rejects an explicit no", () => {
    expect(isSmsVerified(false)).toBe(false);
    expect(isSmsVerified({ success: false })).toBe(false);
    expect(isSmsVerified({ isVerified: false })).toBe(false);
  });
});
