import type { UseQueryResult } from "@tanstack/react-query";
import type { QuizResultsResponse } from "@/src/types";
import { shouldShowBlockingQueryLoader } from "@/src/utils/queryStateUtils";

/** True while there is no result to show yet and one is still expected. */
export const useResultsLoading = (
  query: UseQueryResult<QuizResultsResponse>,
  hasValidParams: boolean,
) =>
  hasValidParams &&
  shouldShowBlockingQueryLoader({
    isPending: query.isPending,
    isFetching: query.isFetching,
    isFetched: query.isFetched,
    hasData: Boolean(query.data?.[0]),
  });
