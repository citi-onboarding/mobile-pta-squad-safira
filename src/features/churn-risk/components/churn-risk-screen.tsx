import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ACCESS_DENIED_MESSAGE,
  KeptDataAlerts,
  LoadingState,
  OFFLINE_MESSAGE,
  ProblemState,
} from "@/shared/components";
import type { KeptQueryProblem } from "@/shared/hooks";
import {
  firstName,
  formatCalendarDate,
  formatDay,
  formatTime,
} from "@/shared/utils";
import { colors } from "@/styles/tokens";

import { useChurnRisk } from "../hooks/use-churn-risk";
import type { ChurnRiskItem, ChurnRiskList } from "../types";

const PROBLEM_MESSAGES: Record<KeptQueryProblem, string> = {
  offline: OFFLINE_MESSAGE,
  "access-denied": ACCESS_DENIED_MESSAGE,
  error: "Não foi possível carregar os clientes em risco.",
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/** The phone's clock is the only reference the app has (no server time). */
function isOlderThanSevenDays(timestamp: number): boolean {
  return Date.now() - timestamp > SEVEN_DAYS_MS;
}

/**
 * "Clientes em risco": the clients at high and medium churn risk of the latest
 * calculation and the main reason of each (PRD F16, RN-20). Pull to refresh.
 */
export function ChurnRiskScreen() {
  const insets = useSafeAreaInsets();
  const risk = useChurnRisk();
  const fetchedAt = formatTime(risk.fetchedAt);

  return (
    <ScrollView
      testID="churn-risk-scroll"
      className="flex-1 bg-background"
      contentContainerClassName="gap-4 px-6 pt-6"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      refreshControl={
        <RefreshControl
          refreshing={risk.isRefreshing}
          onRefresh={risk.refresh}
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
          Clientes em risco
        </Text>
        {risk.list ? (
          <Text
            accessibilityLabel={`Puxe para atualizar. Atualizado às ${fetchedAt}`}
            className="mt-1 font-sans text-body text-ink-muted"
          >
            {`↓ Puxe para atualizar · atualizado às ${fetchedAt}`}
          </Text>
        ) : null}
      </View>

      {risk.isLoading ? <LoadingState /> : null}

      {risk.problem ? (
        <ProblemState
          message={PROBLEM_MESSAGES[risk.problem]}
          onRetry={risk.problem === "access-denied" ? undefined : risk.retry}
          retrying={risk.isRetrying}
        />
      ) : null}

      <KeptDataAlerts
        offline={risk.offline}
        refreshFailed={risk.refreshFailed}
        fetchedAt={risk.fetchedAt}
      />

      {risk.list ? <RiskList list={risk.list} /> : null}
    </ScrollView>
  );
}

function RiskList({ list }: { list: ChurnRiskList }) {
  if (!list.calculadoEm) {
    return (
      <Text className="font-sans text-body text-ink-muted">
        O risco ainda não foi calculado.
      </Text>
    );
  }

  const calculatedAt = Date.parse(list.calculadoEm);
  const day = formatDay(calculatedAt);

  return (
    <>
      <Text className="font-sans text-body text-ink-muted">
        {isOlderThanSevenDays(calculatedAt)
          ? `O cálculo desta semana não rodou. Mostrando o de ${day}.`
          : `Calculado em ${day}`}
      </Text>
      {list.itens.length === 0 ? (
        <Text className="font-sans text-body text-ink">
          Nenhum cliente em risco alto ou médio.
        </Text>
      ) : (
        list.itens.map((item) => <RiskEntry key={item.riscoId} item={item} />)
      )}
    </>
  );
}

function RiskEntry({ item }: { item: ChurnRiskItem }) {
  const band = item.faixa === "ALTO" ? "Alto" : "Médio";
  const salesperson = firstName(item.vendedorNome ?? item.codigoVendedor);
  const purchase = item.ultimaCompraEm
    ? `${salesperson} · última compra em ${formatCalendarDate(item.ultimaCompraEm)}`
    : `${salesperson} · sem compra registrada`;
  const label = [
    `Risco ${band.toLowerCase()}`,
    item.cliente.razaoSocial,
    purchase,
    item.motivoPrincipal.replace(/\.$/, ""),
    item.contatoAtrasado ? "Contato atrasado" : null,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <View
      testID="churn-risk-client"
      accessible
      accessibilityLabel={`${label}.`}
      className="gap-1 rounded-md border border-border bg-surface p-4"
    >
      <View className="flex-row flex-wrap items-center gap-2">
        <Text
          className={`rounded-md px-2 font-sans-semibold text-caption ${
            item.faixa === "ALTO"
              ? "bg-brand-dark text-ink-inverse"
              : "bg-brand-light text-ink"
          }`}
        >
          {band}
        </Text>
        {item.contatoAtrasado ? (
          <Text className="rounded-md bg-brand-light px-2 font-sans-semibold text-caption text-ink">
            Contato atrasado
          </Text>
        ) : null}
      </View>
      <Text className="font-sans-semibold text-title-3 text-ink">
        {item.cliente.razaoSocial}
      </Text>
      <Text className="font-sans text-body text-ink-muted">{purchase}</Text>
      <Text className="font-sans text-body text-ink">
        {item.motivoPrincipal}
      </Text>
    </View>
  );
}
