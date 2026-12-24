import { useCallback, useEffect, useRef, useState } from "react";
import {
  askTutor,
  TutorError,
  TutorErrorCode,
  TutorTurn,
} from "@/src/services/ai/geminiClient";

export type TutorMessageData = TutorTurn & { id: number };

/** The trial conversation. It lives until the chat screen is closed. */
export const useTutorChat = () => {
  const [messages, setMessages] = useState<TutorMessageData[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const [error, setError] = useState<TutorErrorCode | null>(null);
  const messagesRef = useRef<TutorMessageData[]>([]);
  const busyRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const append = useCallback((turn: TutorTurn) => {
    messagesRef.current = [
      ...messagesRef.current,
      { ...turn, id: messagesRef.current.length + 1 },
    ];
    setMessages(messagesRef.current);
  }, []);

  const answer = useCallback(async () => {
    busyRef.current = true;
    setError(null);
    setIsAnswering(true);
    try {
      const text = await askTutor(
        messagesRef.current.map((message) => ({
          role: message.role,
          text: message.text,
        })),
      );
      if (isMountedRef.current) append({ role: "model", text });
    } catch (failure) {
      if (isMountedRef.current) {
        setError(failure instanceof TutorError ? failure.code : "network");
      }
    } finally {
      busyRef.current = false;
      if (isMountedRef.current) setIsAnswering(false);
    }
  }, [append]);

  /** False when the previous question is still being answered. */
  const ask = useCallback(
    (question: string): boolean => {
      const text = question.trim();
      if (!text || busyRef.current) return false;
      append({ role: "user", text });
      void answer();
      return true;
    },
    [answer, append],
  );

  const retry = useCallback(() => {
    if (!busyRef.current) void answer();
  }, [answer]);

  return { messages, isAnswering, error, ask, retry };
};

export type TutorChat = ReturnType<typeof useTutorChat>;
