import type { ReactNode } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { Button } from "@/shared/components";
import { colors } from "@/styles/tokens";

import { useQueryClient } from "@tanstack/react-query";

import { isOfflineWithKeptNumbers, useSession } from "../hooks/use-session";
import { CONNECTION_FAILURE_MESSAGE } from "../messages";

/**
 * Asks the portal server whether a session exists before any route renders,
 * so the app never flashes the wrong screen on startup. When the server cannot
 * be reached, it says so and offers to ask again, unless numbers are kept on
 * the phone.
 */
export function SessionGate({ children }: { children: ReactNode }) {
  const session = useSession();
  const queryClient = useQueryClient();

  if (session.isPending) {
    return (
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Conferindo a sessão"
        className="flex-1 items-center justify-center bg-background"
      >
        <ActivityIndicator color={colors.brand.DEFAULT} />
      </View>
    );
  }

  if (
    session.isError &&
    !isOfflineWithKeptNumbers(session.error, queryClient)
  ) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="mb-6 text-center font-sans text-body text-ink">
          {CONNECTION_FAILURE_MESSAGE}
        </Text>
        <Button
          label="Tentar de novo"
          variant="secondary"
          onPress={() => session.refetch()}
          loading={session.isFetching}
        />
      </View>
    );
  }

  return children;
}
