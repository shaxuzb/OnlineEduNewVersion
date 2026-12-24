import { AxiosError } from "axios";
import {
  getCodeRequestError,
  getResetPasswordError,
} from "./resetPasswordErrors";

const refused = (status: number, data?: unknown) =>
  new AxiosError("refused", undefined, undefined, undefined, {
    status,
    data,
  } as never);

describe("password reset refusals", () => {
  it("puts a wrong code under the code boxes", () => {
    const message = "Tasdiqlash kodi noto'g'ri";
    expect(getResetPasswordError(refused(400, { message }))).toEqual({
      code: message,
    });
  });

  it("maps validation errors to their fields", () => {
    const data = { errors: { NewPassword: ["Parol qisqa"] } };
    expect(getResetPasswordError(refused(400, data)).newPassword).toBe(
      "Parol qisqa",
    );
  });

  it("shows any other refusal for the whole form", () => {
    const message = "Foydalanuvchi topilmadi";
    expect(getResetPasswordError(refused(404, { message }))).toEqual({
      form: message,
    });
  });

  it("does not show the server's code to the user", () => {
    const detail =
      "Record type 'Application.Services.Sys.AccountServices.PasswordResetConfirmDto' has validation metadata";
    const error = refused(400, { title: "Bad request", detail });
    expect(getResetPasswordError(error).form).toMatch(/saqlab bo‘lmadi/);
    expect(getCodeRequestError(error)).toMatch(/SMS yuborib bo‘lmadi/);
  });

  it("tells a lost connection from a refusal", () => {
    expect(getCodeRequestError(new Error("x"))).toMatch(/Internet/);
    expect(getResetPasswordError(new Error("x")).form).toMatch(/Internet/);
  });
});
