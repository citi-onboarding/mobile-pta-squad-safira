import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import type { Query, QueryClient } from "@tanstack/react-query";
import type { PersistedClient } from "@tanstack/react-query-persist-client";

import { HttpError } from "@/services/http";

/**
 * The last numbers of the portal server kept on the phone for use without a
 * connection (ADR 0002). Only these queries are written; the session never is.
 */
export const KEPT_NUMBERS_STORAGE_KEY = "distrilux-kept-numbers";

/** Change it when a kept answer changes shape, so the old copy is dropped. */
export const KEPT_NUMBERS_VERSION = "1";

const KEPT_QUERY_ROOTS = new Set(["weekly-summary", "churn-risk", "notices"]);

/**
 * A failed refresh keeps its data but carries the failure. The phone keeps
 * only the last numbers received, so a reopened app shows no old failure.
 */
function asLastNumbersReceived(client: PersistedClient): string {
  return JSON.stringify({
    ...client,
    clientState: {
      ...client.clientState,
      queries: client.clientState.queries.map((query) => ({
        ...query,
        state: {
          ...query.state,
          status: "success",
          error: null,
          fetchFailureCount: 0,
          fetchFailureReason: null,
        },
      })),
    },
  });
}

/** One per app mount, so its write throttle never outlives the query client. */
export function createKeptNumbersPersister() {
  return createAsyncStoragePersister({
    storage: AsyncStorage,
    key: KEPT_NUMBERS_STORAGE_KEY,
    serialize: asLastNumbersReceived,
  });
}

/** The server refused these numbers to this session, so they are not kept. */
function wasRefused(error: unknown): boolean {
  return (
    error instanceof HttpError && (error.status === 401 || error.status === 403)
  );
}

/**
 * A failed refresh keeps its data, so it is kept by data, not by status,
 * unless the server refused the numbers.
 */
export function isKeptQuery(query: Pick<Query, "queryKey" | "state">): boolean {
  return (
    KEPT_QUERY_ROOTS.has(String(query.queryKey[0])) &&
    query.state.data !== undefined &&
    !wasRefused(query.state.error)
  );
}

export function hasKeptNumbers(queryClient: QueryClient): boolean {
  return queryClient.getQueryCache().getAll().some(isKeptQuery);
}

export async function clearKeptNumbers(): Promise<void> {
  await AsyncStorage.removeItem(KEPT_NUMBERS_STORAGE_KEY);
}
