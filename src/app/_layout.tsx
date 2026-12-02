import { Stack } from "expo-router";

import { SessionGate, useIsManager } from "@/features/auth";
import { AppProviders } from "@/providers";

import "@/styles/global.css";

// The routing layer declares navigation and nothing else (rule R1).
// Providers, fonts and the splash screen live in @/providers/app-providers;
// the session check and the sales-manager rule live in the auth feature.
export default function RootLayout() {
  return (
    <AppProviders>
      <SessionGate>
        <Routes />
      </SessionGate>
    </AppProviders>
  );
}

function Routes() {
  const isManager = useIsManager();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isManager}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!isManager}>
        <Stack.Screen name="(auth)/entrar" />
      </Stack.Protected>
    </Stack>
  );
}
