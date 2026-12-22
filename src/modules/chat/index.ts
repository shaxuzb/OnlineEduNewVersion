import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Chat with the teacher. Loaded on first navigation, so opening the app stays cheap. */
export const chatScreens = {
  Chat: (): Screen => require("./screens/ChatScreen").default,
  AdminChat: (): Screen => require("./screens/AdminChatScreen").default,
};
