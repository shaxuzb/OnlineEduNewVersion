import React, { memo } from "react";
import { Screen } from "@/src/components/layout";
import EmptyState from "@/src/components/feedback/EmptyState";

type QuizErrorStateProps = {
  onRetry: () => void;
  title?: string;
  message?: string;
  actionTitle?: string;
};

export const QuizErrorState = memo(
  ({
    onRetry,
    title,
    message = "Test ma'lumotlari yuklanmadi",
    actionTitle = "Orqaga qaytish",
  }: QuizErrorStateProps) => (
    <Screen title={title} onBack={onRetry}>
      <EmptyState
        art="shield"
        title={message}
        description="Internet aloqasini tekshirib, qaytadan urinib ko‘ring."
        action={{ title: actionTitle, onPress: onRetry }}
      />
    </Screen>
  ),
);
