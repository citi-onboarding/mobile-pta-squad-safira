/**
 * Public API of the auth feature (R3): sign-in, the session of the sales
 * manager, and the header with the greeting and the sign-out.
 */
export { ManagerHeader } from "./components/manager-header";
export { SessionGate } from "./components/session-gate";
export { SignInScreen } from "./components/sign-in-screen";
export { useIsManager } from "./hooks/use-session";
export type { Role, Session } from "./types";
