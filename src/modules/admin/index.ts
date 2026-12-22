import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Admin tools: answering students and managing their accounts. Loaded on first navigation, so opening the app stays cheap. */
export const adminScreens = {
  AdminChats: (): Screen => require("./screens/AdminChatsScreen").default,
  AdminUser: (): Screen => require("./screens/AdminUserScreen").default,
  AdminGrantPlan: (): Screen =>
    require("./screens/AdminGrantPlanScreen").default,
};
