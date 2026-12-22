import { IncomingChatMessage } from "./chatRealtimeUtils";

export const shouldShowChatNotification = (
  chatScreenVisible: boolean,
  appState: string,
) => appState !== "active" || !chatScreenVisible;

/** `senderName` tells an admin which student wrote. */
export const getChatNotificationContent = (
  { threadId }: IncomingChatMessage,
  senderName?: string,
) => ({
  title: senderName ? `${senderName}dan yangi xabar` : "Sizda yangi xabar bor",
  body: "Yangi xabarni ko‘rish uchun ilovani oching",
  data: {
    type: "chat-message",
    threadId: String(threadId),
  },
});
