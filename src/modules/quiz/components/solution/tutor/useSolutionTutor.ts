import { useCallback, useEffect, useRef, useState } from "react";
import {
  createLesson,
  LessonError,
  LessonErrorCode,
  LessonQuestion,
} from "@/src/services/ai/lesson/lessonTutor";
import type { Lesson } from "@/src/services/ai/lesson/types";
import {
  BookError,
  BookErrorCode,
  readProtectedPdf,
} from "@/src/services/media/protectedPdfBase64";

export type LessonLoadState =
  | { status: "loading"; isRetrying: boolean }
  | { status: "ready"; lesson: Lesson }
  | { status: "error"; code: LessonErrorCode | BookErrorCode };

const LOADING: LessonLoadState = { status: "loading", isRetrying: false };

/**
 * Lessons of the open test, one per question. The book is downloaded once
 * and both live until the solution screen is closed.
 */
export const useSolutionTutor = (pdfPath: string) => {
  const [states, setStates] = useState<Record<string, LessonLoadState>>({});
  const bookRef = useRef<Promise<string> | null>(null);
  const runningRef = useRef(new Set<string>());
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      bookRef.current = null;
    };
  }, []);

  const load = useCallback(
    async (question: LessonQuestion) => {
      const key = question.place;
      if (runningRef.current.has(key)) return;
      runningRef.current.add(key);
      const show = (state: LessonLoadState) => {
        if (isMountedRef.current) {
          setStates((current) => ({ ...current, [key]: state }));
        }
      };

      show(LOADING);
      try {
        bookRef.current ??= readProtectedPdf(pdfPath);
        const lesson = await createLesson(await bookRef.current, question, () =>
          show({ status: "loading", isRetrying: true }),
        );
        show({ status: "ready", lesson });
      } catch (error) {
        // A failed download must not stay as the book.
        if (error instanceof BookError) bookRef.current = null;
        const isKnown =
          error instanceof LessonError || error instanceof BookError;
        show({ status: "error", code: isKnown ? error.code : "network" });
      } finally {
        runningRef.current.delete(key);
      }
    },
    [pdfPath],
  );

  return { states, load };
};
