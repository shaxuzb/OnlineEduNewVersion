import React, { memo } from "react";
import { Screen } from "@/src/components/layout";
import LoadingData from "@/src/components/feedback/LoadingData";

type QuizLoadingStateProps = { title?: string; label?: string };

export const QuizLoadingState = memo(
  ({ title, label = "Test yuklanmoqda..." }: QuizLoadingStateProps) => (
    <Screen title={title}>
      <LoadingData label={label} />
    </Screen>
  ),
);
