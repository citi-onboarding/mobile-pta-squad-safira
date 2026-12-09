import { ActivityIndicator, Text, View } from "react-native";

import { formatDateTime } from "@/shared/utils";
import { colors } from "@/styles/tokens";

import { Button } from "./button";
import { ErrorBanner } from "./error-banner";

export const OFFLINE_MESSAGE =
  "Erro ao conectar. Confira a conexão e tente novamente.";

export const ACCESS_DENIED_MESSAGE = "Acesso só para a gerência.";

/** Until the first answer of the portal server arrives. */
export function LoadingState() {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Buscando no servidor do portal…"
      className="items-center gap-3 py-12"
    >
      <ActivityIndicator color={colors.brand.DEFAULT} />
      <Text className="font-sans text-body text-ink-muted">
        Buscando no servidor do portal…
      </Text>
    </View>
  );
}

/** Why there is nothing to show, with "Tentar de novo" when it may help. */
export function ProblemState({
  message,
  onRetry,
  retrying,
}: {
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <View className="items-center gap-6 py-12">
      <Text className="text-center font-sans text-body text-ink">
        {message}
      </Text>
      {onRetry ? (
        <Button
          label="Tentar de novo"
          variant="secondary"
          onPress={onRetry}
          loading={retrying}
        />
      ) : null}
    </View>
  );
}

/** A failed request while numbers are on screen (ADR 0002). */
export function KeptDataAlerts({
  offline,
  refreshFailed,
  fetchedAt,
}: {
  offline: boolean;
  refreshFailed: boolean;
  fetchedAt: number;
}) {
  if (offline) {
    return (
      <ErrorBanner
        message={`Sem conexão. Mostrando os números de ${formatDateTime(fetchedAt)}.`}
      />
    );
  }

  return refreshFailed ? (
    <ErrorBanner message="Não foi possível atualizar os números." />
  ) : null;
}
