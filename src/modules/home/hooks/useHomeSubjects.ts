import { useMemo } from "react";
import { useCurrentUserId } from "@/src/hooks/useQuiz";
import { useStatistics } from "@/src/hooks/useStatistics";
import { SubjectStatistic } from "@/src/types";
import {
  getSubjectAppearance,
  SubjectAppearance,
} from "../constants/subjectAppearance";

export type HomeSubject = SubjectStatistic & {
  appearance: SubjectAppearance;
};

const EMPTY: HomeSubject[] = [];

/** Subjects with their progress and look, plus the averaged overall progress. */
export const useHomeSubjects = () => {
  const userId = useCurrentUserId();
  const { data, isLoading, isError, refetch } = useStatistics(Number(userId));

  const subjects = useMemo<HomeSubject[]>(() => {
    if (!Array.isArray(data) || data.length === 0) return EMPTY;

    return data.map((subject, index) => ({
      ...subject,
      appearance: getSubjectAppearance(
        subject.subjectCode,
        subject.subjectName,
        index,
      ),
    }));
  }, [data]);

  const overallProgress = useMemo(() => {
    if (subjects.length === 0) return 0;
    const total = subjects.reduce((sum, subject) => sum + subject.percent, 0);
    return Math.round(total / subjects.length);
  }, [subjects]);

  return {
    subjects,
    overallProgress,
    /** True on the first load only; refetches keep the current data on screen. */
    isLoading,
    isError,
    refetch,
  };
};

export default useHomeSubjects;
