import { AxiosError } from "axios";
import { getCredentialsError } from "./registrationErrors";

const refused = (status: number, data?: unknown) =>
  new AxiosError("refused", undefined, undefined, undefined, {
    status,
    data,
  } as never);

describe("registration refusals", () => {
  it("puts a taken login under the login field", () => {
    const message = "Bunday login tizimda mavjud";
    expect(getCredentialsError(refused(409, { message }))).toEqual({
      userName: message,
    });
  });

  it("maps validation errors to their fields", () => {
    const data = { errors: { UserName: ["Login qisqa"] } };
    expect(getCredentialsError(refused(400, data)).userName).toBe(
      "Login qisqa",
    );
  });

  it("shows a taken phone number for the whole form", () => {
    const message = "Ushbu mobil raqam bilan oldin ro'yxatdan o'tilgan";
    expect(getCredentialsError(refused(409, { message }))).toEqual({
      form: message,
    });
  });

  it("always has something to say", () => {
    expect(getCredentialsError(refused(409)).form).toMatch(/avval/);
    expect(getCredentialsError(refused(500)).form).toMatch(/Birozdan/);
    expect(getCredentialsError(new Error("x")).form).toMatch(/Internet/);
  });
});
