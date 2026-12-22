import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chatService, ChatReader } from "@/src/services/chat/chatService";
import { adminChatService } from "@/src/services/chat/adminChatService";
import {
  ChatThreadsCache,
  markThreadRead,
} from "@/src/services/chat/adminChatUtils";
import { ChatMessage } from "@/src/types";
import { ChatUnreadState } from "@/src/services/chat/chatRealtimeUtils";

export const chatKeys = {
  all: ["chat"] as const,
  allMessages: ["chat", "messages"] as const,
  messages: (userId: number) => ["chat", "messages", userId] as const,
  unread: ["chat", "unread"] as const,
  threads: ["chat", "threads"] as const,
};

export const useChat = <TData = ChatMessage[] | null>(
  userId: number,
  options?: {
    refetchInterval?: number;
    enabled?: boolean;
    select?: (messages: ChatMessage[] | null) => TData;
  },
) => {
  return useQuery<ChatMessage[] | null, Error, TData>({
    queryKey: chatKeys.messages(userId),
    queryFn: () => chatService.getChatMessages(userId),
    enabled: options?.enabled ?? !!userId,
    refetchInterval: options?.refetchInterval,
    refetchIntervalInBackground: false,
    staleTime: 5000,
    select: options?.select,
  });
};

export const useChatUnread = (options?: { enabled?: boolean }) =>
  useQuery<ChatUnreadState, Error>({
    queryKey: chatKeys.unread,
    queryFn: chatService.getUnread,
    enabled: options?.enabled ?? true,
    staleTime: Infinity,
    gcTime: 30 * 60 * 1000,
  });

export const useSendMessage = (sender: ChatReader) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: { userId: number; text: string }) =>
      sender === "Admin"
        ? adminChatService.sendMessage(values)
        : chatService.sendMessage({ ...values, attachmentUrl: "" }),
    onSuccess: (_data, variables) => {
      if (sender === "Admin") {
        queryClient.invalidateQueries({ queryKey: chatKeys.threads });
      }
      queryClient.invalidateQueries({
        queryKey: chatKeys.messages(variables.userId),
      });
    },
  });
};

export const useReadMessage = (userId: number, reader: ChatReader) => {
  const queryClient = useQueryClient();
  const queryKey = chatKeys.messages(userId);
  // A reader marks what the other side wrote.
  const otherSide = reader === "Admin" ? 0 : 1;

  return useMutation({
    mutationFn: (values: { upToMessageId: number }) =>
      chatService.readMessage(userId, reader, values),
    onMutate: async (values: { upToMessageId: number }) => {
      await queryClient.cancelQueries({ queryKey });

      const previousMessages = queryClient.getQueryData<any[]>(queryKey);
      if (!previousMessages) {
        return { previousMessages };
      }

      queryClient.setQueryData<any[]>(queryKey, (old = []) =>
        old.map((message) => {
          if (
            message.senderType === otherSide &&
            !message.isRead &&
            message.id <= values.upToMessageId
          ) {
            return { ...message, isRead: true };
          }
          return message;
        }),
      );

      return { previousMessages };
    },
    onSuccess: () => {
      if (reader !== "Admin") return;
      queryClient.setQueryData<ChatThreadsCache>(chatKeys.threads, (cache) =>
        markThreadRead(cache, userId),
      );
      queryClient.invalidateQueries({ queryKey: chatKeys.unread });
    },
    onError: (_error, _values, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(queryKey, context.previousMessages);
      }
    },
  });
};
