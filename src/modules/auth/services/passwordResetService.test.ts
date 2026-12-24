/// <reference types="jest" />

import { $axiosBase, $axiosPrivate } from "@/src/services/api/AxiosService";
import { passwordResetService } from "./passwordResetService";

jest.mock("@/src/services/api/AxiosService", () => ({
  $axiosBase: { post: jest.fn() },
  $axiosPrivate: { post: jest.fn() },
}));

const baseApi = $axiosBase as unknown as { post: jest.Mock };
const privateApi = $axiosPrivate as unknown as { post: jest.Mock };

describe("password reset public bootstrap endpoints", () => {
  beforeEach(() => jest.clearAllMocks());

  it("requests a reset code with the public client", async () => {
    await passwordResetService.request("test-phone");

    expect(baseApi.post).toHaveBeenCalledWith(
      "account/password-reset/request",
      { phone: "test-phone" },
    );
    expect(privateApi.post).not.toHaveBeenCalled();
  });

  it("sends only the fields the server knows", async () => {
    const payload = { phone: "test-phone", code: "000000", newPassword: "new" };
    const form = { ...payload, confirmPassword: "new" };
    await passwordResetService.confirm(form);

    expect(baseApi.post).toHaveBeenCalledWith(
      "account/password-reset/confirm",
      payload,
    );
  });
});
