import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { HttpError } from "@/services/http";

import { weeklySummaryService } from "../services/weekly-summary-service";

export const WEEKLY_SUMMARY_QUERY_KEY = ["weekly-summary"] as const;

/** Why the summary could not be shown. */
export type WeeklySummaryProblem = "offline" | "access-denied" | "error";

function problemOf(error: unknown): WeeklySummaryProblem {
  if (error instanceof HttpError) {
    if (error.isNetworkError) return "offline";
    if (error.status === 403) return "access-denied";
  }
  return "error";
}

/**
 * The current week from the portal server, with the time it was fetched, a
 * retry for the first fetch, and a refresh that keeps the numbers on screen.
 */
export function useWeeklySummary() {
  const query = useQuery({
    queryKey: WEEKLY_SUMMARY_QUERY_KEY,
    queryFn: weeklySummaryService.getCurrentWeek,
  });
  const [isRefreshing, setRefreshing] = useState(false);

  const problem = query.isError ? problemOf(query.error) : null;

  async function refresh() {
    setRefreshing(true);
    try {
      await query.refetch();
    } finally {
      setRefreshing(false);
    }
  }

  return {
    summary: problem === "access-denied" ? undefined : query.data,
    fetchedAt: query.dataUpdatedAt,
    isLoading: query.isPending && !query.isError,
    // A failure with numbers on screen is a failed refresh, not an empty state.
    problem: query.data && problem !== "access-denied" ? null : problem,
    refreshFailed: query.isRefetchError && problem !== "access-denied",
    isRetrying: query.isError && query.isFetching,
    isRefreshing,
    retry: () => query.refetch(),
    refresh,
  };
}
