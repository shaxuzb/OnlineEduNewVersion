import { ChatMessage } from "@/src/types";
import { getApiStatus } from "../api/apiError";
import { $axiosPrivate } from "../api/AxiosService";
import { ChatUnreadState, normalizeUnreadPayload } from "./chatRealtimeUtils";

export type ChatReader = "Admin" | "User";

export const chatService = {
  getUnread: async (): Promise<ChatUnreadState> => {
    const { data } = await $axiosPrivate.get("/chat/unread");
    return normalizeUnreadPayload(data);
  },

  getChatMessages: async (userId: number): Promise<ChatMessage[] | null> => {
    try {
      const { data } = await $axiosPrivate.get<ChatMessage[]>(
        `/chat/${userId}/messages`,
        {
          params: {
            take: 500,
          },
        },
      );
      return [...data].reverse();
    } catch (error) {
      // Nobody has written yet: an empty chat, not a failure.
      if (getApiStatus(error) === 404) return [];
      throw error;
    }
  },
  sendMessage: async (values: {
    userId: number;
    text: string;
    attachmentUrl: string;
  }) => {
    const { data } = await $axiosPrivate.post("/chat/send/user", values);
    return data;
  },
  readMessage: async (
    userId: number,
    reader: ChatReader,
    values: { upToMessageId: number },
  ) => {
    const { data } = await $axiosPrivate.post(
      `/chat/${userId}/read?reader=${reader}`,
      values,
    );
    return data;
  },
};
