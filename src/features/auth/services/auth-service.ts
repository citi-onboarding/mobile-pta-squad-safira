import type { Credentials, Session } from "../types";

// Red phase placeholder: implemented in Green.
export const authService = {
  signIn: async (_credentials: Credentials): Promise<void> => {},
  getSession: async (): Promise<Session | null> => null,
  signOut: async (): Promise<void> => {},
};
