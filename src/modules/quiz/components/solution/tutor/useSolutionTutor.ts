import { useCallback, useEffect, useRef, useState } from "react";
import {
  createLesson,
  LessonError,
  LessonErrorCode,
  LessonQuestion,
  RetryReason,
} from "@/src/services/ai/lesson/lessonTutor";
import type { Lesson } from "@/src/services/ai/lesson/types";
import {
  BookError,
  BookErrorCode,
  forgetBook,
  TutorBook,
  uploadBook,
} from "@/src/services/ai/tutorBook";
import { TutorError } from "@/src/services/ai/geminiRequest";

export type LessonLoadState =
  | { status: "loading"; retry?: RetryReason }
  | { status: "ready"; lesson: Lesson }
  | { status: "error"; code: LessonErrorCode | BookErrorCode };

const LOADING: LessonLoadState = { status: "loading" };

/**
 * Lessons of the open test, one per question. The tutor gets the book
 * once, and both live until the solution screen is closed.
 */
export const useSolutionTutor = (pdfPath: string) => {
  const [states, setStates] = useState<Record<string, LessonLoadState>>({});
  const bookRef = useRef<Promise<TutorBook> | null>(null);
  const runningRef = useRef(new Set<string>());
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      void bookRef.current?.then(forgetBook, () => undefined);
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
        bookRef.current ??= uploadBook(pdfPath).catch((error) => {
          // A failed upload must not stay as the book.
          bookRef.current = null;
          throw error;
        });
        const lesson = await createLesson(
          await bookRef.current,
          question,
          (retry) => show({ status: "loading", retry }),
        );
        show({ status: "ready", lesson });
      } catch (error) {
        const isKnown =
          error instanceof LessonError ||
          error instanceof BookError ||
          error instanceof TutorError;
        show({ status: "error", code: isKnown ? error.code : "network" });
      } finally {
        runningRef.current.delete(key);
      }
    },
    [pdfPath],
  );

  return { states, load };
};
