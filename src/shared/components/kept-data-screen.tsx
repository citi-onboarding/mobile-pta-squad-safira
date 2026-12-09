import type { ReactNode } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";

import type { KeptQueryProblem } from "@/shared/hooks";
import { formatTime } from "@/shared/utils";
import { colors } from "@/styles/tokens";

import {
  ACCESS_DENIED_MESSAGE,
  KeptDataAlerts,
  LoadingState,
  OFFLINE_MESSAGE,
  ProblemState,
} from "./server-data-states";

/** What a tab needs from `useKeptQuery`, without its data. */
export type KeptDataState = {
  fetchedAt: number;
  isLoading: boolean;
  problem: KeptQueryProblem | null;
  offline: boolean;
  refreshFailed: boolean;
  isRetrying: boolean;
  isRefreshing: boolean;
  retry: () => unknown;
  refresh: () => Promise<void>;
};

export type KeptDataScreenProps = {
  testID: string;
  title: string;
  /** The message when the numbers could not be loaded for another reason. */
  errorMessage: string;
  state: KeptDataState;
  hasData: boolean;
  children: ReactNode;
};

/**
 * A tab of numbers from the portal server: the title, "pull to refresh" with
 * the time they were fetched, and the loading, problem, and offline states.
 * The tab bar already keeps the bottom safe area, so only the spacing is added.
 */
export function KeptDataScreen({
  testID,
  title,
  errorMessage,
  state,
  hasData,
  children,
}: KeptDataScreenProps) {
  const fetchedAt = formatTime(state.fetchedAt);
  const messages: Record<KeptQueryProblem, string> = {
    offline: OFFLINE_MESSAGE,
    "access-denied": ACCESS_DENIED_MESSAGE,
    error: errorMessage,
  };

  return (
    <ScrollView
      testID={testID}
      className="flex-1 bg-background"
      contentContainerClassName="gap-4 px-6 pb-6 pt-6"
      refreshControl={
        <RefreshControl
          refreshing={state.isRefreshing}
          onRefresh={state.refresh}
          tintColor={colors.brand.DEFAULT}
          colors={[colors.brand.DEFAULT]}
        />
      }
    >
      <View>
        <Text
          accessibilityRole="header"
          className="font-sans-bold text-title-2 text-ink"
        >
          {title}
        </Text>
        {hasData ? (
          <Text
            accessibilityLabel={`Puxe para atualizar. Atualizado às ${fetchedAt}`}
            className="mt-1 font-sans text-body text-ink-muted"
          >
            {`↓ Puxe para atualizar · atualizado às ${fetchedAt}`}
          </Text>
        ) : null}
      </View>

      {state.isLoading ? <LoadingState /> : null}

      {state.problem ? (
        <ProblemState
          message={messages[state.problem]}
          onRetry={state.problem === "access-denied" ? undefined : state.retry}
          retrying={state.isRetrying}
        />
      ) : null}

      <KeptDataAlerts
        offline={state.offline}
        refreshFailed={state.refreshFailed}
        fetchedAt={state.fetchedAt}
      />

      {children}
    </ScrollView>
  );
}
