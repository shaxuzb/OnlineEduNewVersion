import React from "react";
import { Screen } from "@/src/components/layout";
import Art from "@/src/components/ui/Art";
import Floating from "@/src/components/ui/Floating";
import { useCurrentUserId } from "@/src/hooks/useQuiz";
import ChatRoom from "../../components/ChatRoom";

/** The student's conversation with the teacher. */
export default function ChatScreen() {
  const userId = useCurrentUserId();

  return (
    <Screen
      title="Xabarlar"
      subtitle="Odatda 1 soatda javob beramiz"
      right={
        <Floating distance={4}>
          <Art name="chat" size={58} />
        </Floating>
      }
    >
      <ChatRoom userId={Number(userId)} viewer="User" />
    </Screen>
  );
}
