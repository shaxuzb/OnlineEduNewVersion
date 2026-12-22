import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Profile, personal data and payment history. Loaded on first navigation, so opening the app stays cheap. */
export const profileScreens = {
  Profile: (): Screen => require("./screens/ProfileScreen").default,
  PersonalInfo: (): Screen => require("./screens/PersonalInfoScreen").default,
  PaymentOrders: (): Screen => require("./screens/PaymentOrdersScreen").default,
};
