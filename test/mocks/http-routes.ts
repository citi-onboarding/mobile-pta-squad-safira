/**
 * Answers a mocked `fetch` by method and path, for tests where one action makes
 * several requests (sign-in, then who is signed in, then the summary).
 *
 * Each route takes a list of answers used in order; the last one repeats. An
 * answer is a response, an error to reject with (a network failure), or a
 * promise that never settles (a request still running). A request with no
 * route fails the test, so an unexpected call never passes silently.
 *
 * ```ts
 * const fetchMock = mockFetch();
 *
 * mockRoutes(fetchMock, {
 *   "GET /auth/me": [jsonResponse(MANAGER)],
 *   "GET /painel/semana": [jsonResponse({}, { status: 500 }), jsonResponse(week)],
 * });
 * ```
 */
import type { FakeResponse } from "./http";

export type RouteAnswer = FakeResponse | Error | Promise<never>;

export type Routes = Record<string, RouteAnswer[]>;

export function mockRoutes(fetchMock: jest.Mock, routes: Routes): void {
  const calls = new Map<string, number>();

  fetchMock.mockImplementation((url: string, init: { method?: string }) => {
    const path = new URL(url).pathname;
    const key = `${init.method ?? "GET"} ${path}`;
    const answers = routes[key];

    if (!answers || answers.length === 0) {
      throw new Error(`Unexpected request in the test: ${key}`);
    }

    const count = calls.get(key) ?? 0;
    calls.set(key, count + 1);
    const answer = answers[Math.min(count, answers.length - 1)];

    if (answer instanceof Error) return Promise.reject(answer);
    if (answer instanceof Promise) return answer;
    return Promise.resolve(answer);
  });
}

const unanswered = new Set<(reason: Error) => void>();

/**
 * A request that gets no answer during the test, to observe a state while it
 * runs. It is aborted once the suite's screens are unmounted, so the client's
 * timeout timer does not outlive the suite and keep the Jest worker alive.
 */
export function pending(): Promise<never> {
  const request = new Promise<never>((_, reject) => {
    unanswered.add(reject);
  });
  request.catch(() => undefined);
  return request;
}

afterAll(() => {
  const aborted = new Error("The test ended before the request was answered.");
  aborted.name = "AbortError";
  unanswered.forEach((reject) => reject(aborted));
  unanswered.clear();
});

/** The rejection `fetch` produces on React Native when there is no network. */
export function networkFailure(): Error {
  return new TypeError("Network request failed");
}

/** The calls the mocked `fetch` received for one route, in order. */
export function callsTo(
  fetchMock: jest.Mock,
  route: string,
): [string, RequestInit][] {
  const [method, path] = route.split(" ");

  return (fetchMock.mock.calls as [string, RequestInit][]).filter(
    ([url, init]) =>
      (init.method ?? "GET") === method && new URL(url).pathname === path,
  );
}
