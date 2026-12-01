import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { Button } from "@/shared/components";

import { useSession } from "../hooks/use-session";
import { CONNECTION_FAILURE_MESSAGE } from "../messages";

/**
 * Asks the portal server whether a session exists before any route renders,
 * so the app never flashes the wrong screen on startup. When the server cannot
 * be reached, it says so and offers to ask again.
 */
export function SessionGate({ children }: { children: ReactNode }) {
  const session = useSession();

  if (session.isPending) return null;

  if (session.isError) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="mb-6 text-center font-sans text-base text-ink">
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
