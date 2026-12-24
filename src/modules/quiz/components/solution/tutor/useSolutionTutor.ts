import { useCallback, useEffect, useRef, useState } from "react";
import {
  explainSolution,
  SolutionError,
  SolutionErrorCode,
  SolutionExplanation,
  SolutionQuestion,
} from "@/src/services/ai/solutionTutor";
import {
  BookError,
  BookErrorCode,
  readProtectedPdf,
} from "@/src/services/media/protectedPdfBase64";

export type ExplanationState =
  | { status: "loading"; isRetrying: boolean }
  | { status: "ready"; explanation: SolutionExplanation }
  | { status: "error"; code: SolutionErrorCode | BookErrorCode };

const LOADING: ExplanationState = { status: "loading", isRetrying: false };

/**
 * Explanations of the open test, one per question. The book is downloaded once
 * and both live until the solution screen is closed.
 */
export const useSolutionTutor = (pdfPath: string) => {
  const [states, setStates] = useState<Record<string, ExplanationState>>({});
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

  const explain = useCallback(
    async (question: SolutionQuestion) => {
      const key = question.place;
      if (runningRef.current.has(key)) return;
      runningRef.current.add(key);
      const show = (state: ExplanationState) => {
        if (isMountedRef.current) {
          setStates((current) => ({ ...current, [key]: state }));
        }
      };

      show(LOADING);
      try {
        bookRef.current ??= readProtectedPdf(pdfPath);
        const explanation = await explainSolution(
          await bookRef.current,
          question,
          () => show({ status: "loading", isRetrying: true }),
        );
        show({ status: "ready", explanation });
      } catch (error) {
        // A failed download must not stay as the book.
        if (error instanceof BookError) bookRef.current = null;
        const isKnown =
          error instanceof SolutionError || error instanceof BookError;
        show({ status: "error", code: isKnown ? error.code : "network" });
      } finally {
        runningRef.current.delete(key);
      }
    },
    [pdfPath],
  );

  return { states, explain };
};
