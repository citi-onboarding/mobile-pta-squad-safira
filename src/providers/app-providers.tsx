import {
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { type ReactNode, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  type Metrics,
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";

import { colors } from "@/styles/tokens";

/**
 * Composition of every application-wide provider.
 *
 * It lives here rather than in `src/app/_layout.tsx` so the routing layer stays
 * free of logic (rule R1), and so tests can mount the exact same tree through
 * `test/render.tsx`.
 */

SplashScreen.preventAutoHideAsync();

/**
 * Server data (session, weekly summary) lives in React Query, as in the portal.
 * No automatic retry: the person retries with "Tentar de novo" or by pulling to
 * refresh, and an error status (401, 403, 429) does not change on retry.
 */
function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  });
}

export type AppProvidersProps = {
  children: ReactNode;
  /**
   * Tests only. In production the default is the real window metrics, which
   * avoid an extra layout frame on startup.
   */
  initialMetrics?: Metrics | null;
};

export function AppProviders({
  children,
  initialMetrics = initialWindowMetrics,
}: AppProvidersProps) {
  // One client per app mount, so a test or a remount never shares a cache.
  const [queryClient] = useState(createQueryClient);
  const [fontsLoaded] = useFonts({
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    // Paints the native window background. Without it, Android flashes white
    // between the splash screen and the first frame.
    SystemUI.setBackgroundColorAsync(colors.background);
  }, []);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView className="flex-1">
        {/*
        Edge-to-edge is on: content draws behind the system bars. To respect the
        edges, call `useSafeAreaInsets()` in the screen. To opt out globally,
        wrap the children in
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>.
      */}
        <SafeAreaProvider initialMetrics={initialMetrics}>
          {children}
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
