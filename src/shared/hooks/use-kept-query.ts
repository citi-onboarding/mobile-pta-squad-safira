import { type QueryKey, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { HttpError } from "@/services/http";

/** Why the numbers could not be shown. */
export type KeptQueryProblem = "offline" | "access-denied" | "error";

function problemOf(error: unknown): KeptQueryProblem {
  if (error instanceof HttpError) {
    if (error.isNetworkError) return "offline";
    if (error.status === 403) return "access-denied";
  }
  return "error";
}

/**
 * Numbers from the portal server that may come from the phone's copy: the
 * time they were fetched, a retry for the first fetch, and a refresh that
 * keeps them on screen. `offline` says a request did not reach the server
 * while numbers are on screen.
 */
export function useKeptQuery<T>(queryKey: QueryKey, queryFn: () => Promise<T>) {
  const query = useQuery({ queryKey, queryFn });
  const [isRefreshing, setRefreshing] = useState(false);

  const problem = query.isError ? problemOf(query.error) : null;
  const data = problem === "access-denied" ? undefined : query.data;

  async function refresh() {
    setRefreshing(true);
    try {
      await query.refetch();
    } finally {
      setRefreshing(false);
    }
  }

  return {
    data,
    fetchedAt: query.dataUpdatedAt,
    isLoading: query.isPending && !query.isError,
    problem: data === undefined ? problem : null,
    offline: data !== undefined && problem === "offline",
    refreshFailed: data !== undefined && problem === "error",
    isRetrying: query.isError && query.isFetching,
    isRefreshing,
    retry: () => query.refetch(),
    refresh,
  };
}
