/**
 * Writes numbers to the phone storage the way the app keeps them, so a test
 * can start the app as if it had been used before.
 */
import { QueryClient, type QueryKey } from "@tanstack/react-query";
import { persistQueryClientSave } from "@tanstack/react-query-persist-client";

import {
  KEPT_NUMBERS_VERSION,
  createKeptNumbersPersister,
  isKeptQuery,
} from "@/shared/storage";

export async function keepOnPhone(
  entries: [QueryKey, unknown][],
  fetchedAt: number,
): Promise<void> {
  const queryClient = new QueryClient();
  entries.forEach(([queryKey, data]) =>
    queryClient.setQueryData(queryKey, data, { updatedAt: fetchedAt }),
  );

  await persistQueryClientSave({
    queryClient,
    persister: createKeptNumbersPersister(),
    buster: KEPT_NUMBERS_VERSION,
    dehydrateOptions: { shouldDehydrateQuery: isKeptQuery },
  });
  queryClient.clear();
}
