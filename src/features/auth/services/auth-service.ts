import { HttpError, httpClient } from "@/services/http";

import type { Credentials, Session } from "../types";

/**
 * The sign-in routes of the portal back end (BACK-01). The session itself is
 * the HttpOnly cookie the device keeps (ADR 0001): nothing here reads or
 * stores a token.
 */
export const authService = {
  async signIn(credentials: Credentials): Promise<void> {
    await httpClient.post("/auth/login", credentials);
  },

  /** Who is signed in, or `null` when there is no session (401). */
  async getSession(): Promise<Session | null> {
    try {
      return await httpClient.get<Session>("/auth/me");
    } catch (error) {
      if (error instanceof HttpError && error.status === 401) return null;
      throw error;
    }
  },

  async signOut(): Promise<void> {
    await httpClient.post("/auth/logout");
  },
};
