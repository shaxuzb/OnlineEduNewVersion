import { $axiosPrivate } from "../api/AxiosService";
import { ChatThreadsPage, normalizeThreadsPage } from "./adminChatUtils";

export const THREADS_PAGE_SIZE = 20;

/** Chat requests only an admin may send. */
export const adminChatService = {
  getThreads: async (page: number): Promise<ChatThreadsPage> => {
    const { data } = await $axiosPrivate.get("/chat/threads", {
      params: { page, pageSize: THREADS_PAGE_SIZE },
    });
    return normalizeThreadsPage(data);
  },

  sendMessage: async (values: { userId: number; text: string }) => {
    await $axiosPrivate.post("/chat/send/admin", values);
  },
};
