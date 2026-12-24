import { useCallback } from "react";
import { InteractionManager } from "react-native";
import { alertService } from "@/src/components/alert/alertService";
import { usePreloadThemeTest } from "@/src/hooks/useQuiz";
import { quizScreens } from "@/src/modules/quiz";
import type { ChapterTheme } from "@/src/types";
import { settleWithin } from "@/src/utils/helpers/settleWithin";

/** On a slow network the test opens anyway and goes on loading there. */
const TEST_WAIT_MS = 4000;

export type CertificateMode = "timed" | "untimed";

/**
 * Asks how to take a certificate test. It loads while the user chooses, and
 * the chosen button waits for the rest, so the test opens ready.
 */
export const useCertificateStart = (
  onOpen: (theme: ChapterTheme, mode: CertificateMode) => void,
) => {
  const preloadTest = usePreloadThemeTest();

  return useCallback(
    (theme: ChapterTheme) => {
      if (!theme.testId) {
        alertService.open({
          type: "warning",
          title: "Test tayyor emas",
          description:
            "Test hali yuklanmagan. Tayyor bo‘lgach, siz uni boshlashingiz mumkin.",
          showCancel: false,
          okText: "Yopish",
        });
        return;
      }

      const testReady = preloadTest(theme.testId);
      const start = (mode: CertificateMode) => ({
        work: () => {
          quizScreens.QuizScreenSertificate();
          return settleWithin(testReady, TEST_WAIT_MS);
        },
        done: () => onOpen(theme, mode),
      });

      alertService.open({
        art: "clock",
        title: "Imtihon rejimini tanlang",
        description: "Testni qanday ishlamoqchisiz?",
        secondaryText: "Vaqtga qo‘ymasdan",
        okText: "Vaqtga qo‘yib",
        onSecondary: start("untimed"),
        onOk: start("timed"),
      });
      // The screen's code too, once the dialog has appeared.
      InteractionManager.runAfterInteractions(() => {
        quizScreens.QuizScreenSertificate();
      });
    },
    [onOpen, preloadTest],
  );
};
