import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Sign in, registration and password reset. Loaded on first navigation, so opening the app stays cheap. */
export const authScreens = {
  Login: (): Screen => require("./screens/LoginScreen").default,
  Register: (): Screen => require("./screens/RegisterScreen").default,
  ResetPassword: (): Screen => require("./screens/ResetPasswordScreen").default,
};
