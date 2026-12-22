import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Subscription plans and card payment. Loaded on first navigation, so opening the app stays cheap. */
export const purchaseScreens = {
  PurchaseScreen: (): Screen => require("./screens/PurchaseScreen").default,
  PurchasePrice: (): Screen => require("./screens/PurchasePriceScreen").default,
  Checkout: (): Screen => require("./screens/CheckoutScreen").default,
  CreditCardScreen: (): Screen => require("./screens/CreditCardScreen").default,
  OTPCardVerification: (): Screen => require("./screens/CardOtpScreen").default,
};

export { PurchaseModal } from "./components/PurchaseModal";
export { PurchaseProvider } from "./context/PurchaseContext";
export { default as SegmentedTabs } from "./components/SegmentedTabs";
export { formatDay, getTierLook } from "./utils/tierLook";
