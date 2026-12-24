import React, { useState } from "react";
import { Screen } from "@/src/components/layout";
import ChatRoom from "../components/ChatRoom";
import ChatSwitch, { ChatSection } from "./ChatSwitch";
import TutorRoom from "./TutorRoom";
import { useTutorChat } from "./useTutorChat";

/** The chat with the AI tutor next to the teacher's messages. */
export default function TutorChatScreen({ userId }: { userId: number }) {
  const [section, setSection] = useState<ChatSection>("tutor");
  // Kept here, so a look at the messages does not lose the conversation.
  const chat = useTutorChat();
  const isTutor = section === "tutor";

  return (
    <Screen
      title={isTutor ? "AI Ustoz" : "Xabarlar"}
      subtitle={
        isTutor
          ? "Matematika bo‘yicha yordamchi"
          : "Odatda 1 soatda javob beramiz"
      }
      hero={<ChatSwitch value={section} onChange={setSection} />}
    >
      {isTutor ? (
        <TutorRoom chat={chat} />
      ) : (
        <ChatRoom userId={userId} viewer="User" />
      )}
    </Screen>
  );
}
