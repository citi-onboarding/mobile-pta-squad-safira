import {
  type QueryClient,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";

import { HttpError, onUnauthorized } from "@/services/http";
import { clearKeptNumbers, hasKeptNumbers } from "@/shared/storage";

import {
  SIGN_IN_FAILURE_MESSAGE,
  TOO_MANY_ATTEMPTS_MESSAGE,
  WRONG_CREDENTIALS_MESSAGE,
} from "../messages";
import { authService } from "../services/auth-service";
import type { Credentials, Session } from "../types";

/**
 * The session as the app sees it: the signed-in sales manager, or nobody.
 * `accessDenied` says that the last person who got in had another role and was
 * signed out, so the sign-in can explain why (US-016).
 */
export type SessionState = {
  user: Session | null;
  accessDenied: boolean;
};

export const SESSION_QUERY_KEY = ["auth", "session"] as const;

const SIGNED_OUT: SessionState = { user: null, accessDenied: false };
const ACCESS_DENIED: SessionState = { user: null, accessDenied: true };

/** Only the sales manager uses the app (US-016). */
export function isManager(user: Session | null): boolean {
  return user?.papel === "GERENTE";
}

/**
 * The single place that applies the sales-manager-only rule, on startup and
 * after a sign-in. Another role is signed out on the server, not only hidden.
 */
async function admit(user: Session | null): Promise<SessionState> {
  if (!user) return SIGNED_OUT;
  if (isManager(user)) return { user, accessDenied: false };

  await authService.signOut().catch(() => undefined);
  return ACCESS_DENIED;
}

async function fetchSession(): Promise<SessionState> {
  return admit(await authService.getSession());
}

/**
 * The one definition of the session query, so whichever hook refetches it,
 * a session that is not a sales manager's always forgets the server data.
 */
function sessionQueryOptions(queryClient: QueryClient) {
  return queryOptions({
    queryKey: SESSION_QUERY_KEY,
    queryFn: async () => {
      const state = await fetchSession();
      if (!isManager(state.user)) await forgetServerData(queryClient);
      return state;
    },
    staleTime: Infinity,
  });
}

/**
 * Forgets the session and every piece of server data read with it, on the
 * phone too (ADR 0002).
 */
async function endSession(queryClient: QueryClient, state: SessionState) {
  await forgetServerData(queryClient);
  queryClient.setQueryData(SESSION_QUERY_KEY, state);
}

async function forgetServerData(queryClient: QueryClient) {
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== SESSION_QUERY_KEY[0],
  });
  await clearKeptNumbers();
}

/**
 * Kept numbers exist only if the last person was a sales manager whose
 * session did not end, so when the session check fails (no connection, a
 * server error, too many requests) the app keeps them open. The next request
 * that reaches the server confirms the session or ends it.
 */
export function canOpenKeptNumbers(
  error: unknown,
  queryClient: QueryClient,
): boolean {
  return error instanceof HttpError && hasKeptNumbers(queryClient);
}

/**
 * Asks the portal server, once, whether a session exists. No sales manager
 * means no kept numbers. While it is mounted, a 401 to any request ends the
 * session, so the route guard opens the sign-in. After an offline start, the
 * first request that reaches the server asks for the session again.
 */
export function useSession() {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      onUnauthorized(() => {
        void endSession(queryClient, SIGNED_OUT);
      }),
    [queryClient],
  );

  useEffect(
    () =>
      queryClient.getQueryCache().subscribe((event) => {
        const answeredByServer =
          event.type === "updated" &&
          event.action.type === "success" &&
          event.query.queryKey[0] !== SESSION_QUERY_KEY[0];
        const sessionUnknown =
          queryClient.getQueryState(SESSION_QUERY_KEY)?.status === "error";

        if (answeredByServer && sessionUnknown) {
          void queryClient.refetchQueries({ queryKey: SESSION_QUERY_KEY });
        }
      }),
    [queryClient],
  );

  return useQuery(sessionQueryOptions(queryClient));
}

/** Reads the session already known, without asking the server. */
export function useKnownSession(): SessionState {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    ...sessionQueryOptions(queryClient),
    enabled: false,
  });

  return data ?? SIGNED_OUT;
}

/**
 * Forgets that the last person was refused, so the explanation does not stay
 * on screen once someone tries to sign in again.
 */
export function useDismissAccessDenied(): () => void {
  const queryClient = useQueryClient();

  return () => {
    const known = queryClient.getQueryData<SessionState>(SESSION_QUERY_KEY);
    if (known?.accessDenied) {
      queryClient.setQueryData(SESSION_QUERY_KEY, SIGNED_OUT);
    }
  };
}

export function useIsManager(): boolean {
  const queryClient = useQueryClient();
  const { data, error } = useQuery({
    ...sessionQueryOptions(queryClient),
    enabled: false,
  });

  return (
    isManager(data?.user ?? null) || canOpenKeptNumbers(error, queryClient)
  );
}

export function signInErrorMessage(error: unknown): string {
  if (error instanceof HttpError) {
    if (error.status === 401) return WRONG_CREDENTIALS_MESSAGE;
    if (error.status === 429) return TOO_MANY_ATTEMPTS_MESSAGE;
  }
  return SIGN_IN_FAILURE_MESSAGE;
}

/** Signs in, then asks the server who got in (the card's order). */
export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: Credentials) => {
      await authService.signIn(credentials);
      const state = await fetchSession();
      // The server accepted the credentials but has no session for the app
      // (the cookie was not kept), so the sign-in did not work.
      if (!state.user && !state.accessDenied) {
        throw new Error("The session was not kept after signing in.");
      }
      return state;
    },
    onSuccess: (state) => queryClient.setQueryData(SESSION_QUERY_KEY, state),
  });
}

/** Ends the session on the server; the app forgets it even when offline. */
export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.signOut().catch(() => undefined),
    // Returned, so the sign-out settles only after the phone forgot the numbers.
    onSettled: () => endSession(queryClient, SIGNED_OUT),
  });
}
