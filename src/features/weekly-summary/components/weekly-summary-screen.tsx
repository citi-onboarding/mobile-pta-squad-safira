import type { ReactNode } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components";
import {
  formatDateTime,
  formatDay,
  formatMoney,
  formatTime,
  formatWeekDay,
} from "@/shared/utils";
import { colors } from "@/styles/tokens";

import {
  useWeeklySummary,
  type WeeklySummaryProblem,
} from "../hooks/use-weekly-summary";
import type { SalespersonRevenue, WeeklySummary } from "../types";

const PROBLEM_MESSAGES: Record<WeeklySummaryProblem, string> = {
  offline: "Erro ao conectar. Confira a conexão e tente novamente.",
  "access-denied": "Acesso só para a gerência.",
  error: "Não foi possível carregar os números da semana.",
};

/**
 * "Esta semana": the sales manager's numbers of the current week, read from
 * the portal server (US-016, RN-14, RN-17, RN-20). Pull down to fetch again.
 */
export function WeeklySummaryScreen() {
  const insets = useSafeAreaInsets();
  const week = useWeeklySummary();

  return (
    <ScrollView
      testID="weekly-summary-scroll"
      className="flex-1 bg-background"
      contentContainerClassName="gap-4 px-6 pt-6"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      refreshControl={
        <RefreshControl
          refreshing={week.isRefreshing}
          onRefresh={week.refresh}
          tintColor={colors.brand.DEFAULT}
          colors={[colors.brand.DEFAULT]}
        />
      }
    >
      <View>
        <Text
          accessibilityRole="header"
          className="font-sans-semibold text-2xl text-ink"
        >
          Esta semana
        </Text>
        {week.summary ? (
          <Text className="mt-1 font-sans text-sm text-ink-muted">
            {`↓ Puxe para atualizar · atualizado às ${formatTime(week.fetchedAt)}`}
          </Text>
        ) : null}
      </View>

      {week.isLoading ? (
        <View className="items-center gap-3 py-12">
          <ActivityIndicator color={colors.brand.DEFAULT} />
          <Text className="font-sans text-base text-ink-muted">
            Buscando no servidor do portal…
          </Text>
        </View>
      ) : null}

      {week.problem ? (
        <View className="items-center gap-6 py-12">
          <Text className="text-center font-sans text-base text-ink">
            {PROBLEM_MESSAGES[week.problem]}
          </Text>
          {week.problem === "access-denied" ? null : (
            <Button
              label="Tentar de novo"
              variant="secondary"
              onPress={week.retry}
              loading={week.isRetrying}
            />
          )}
        </View>
      ) : null}

      {week.refreshFailed ? (
        <Text
          accessibilityLiveRegion="polite"
          className="rounded-md bg-danger-surface px-4 py-3 font-sans text-sm text-danger"
        >
          Não foi possível atualizar os números.
        </Text>
      ) : null}

      {week.summary ? <WeekNumbers summary={week.summary} /> : null}
    </ScrollView>
  );
}

function WeekNumbers({ summary }: { summary: WeeklySummary }) {
  const { semana, clientesEmAtraso, clientesEmRisco, ultimaSincronizacao } =
    summary;

  return (
    <>
      <Card
        title={`Faturamento da semana · ${formatWeekDay(semana.inicio)} a ${formatWeekDay(semana.fim)}`}
      >
        <Text className="font-sans-semibold text-3xl text-ink">
          {formatMoney(summary.faturamentoCentavos)}
        </Text>
        <Variation summary={summary} />
      </Card>

      <Card title="Clientes em atraso">
        <Text className="font-sans-semibold text-3xl text-ink">
          {String(clientesEmAtraso.quantidade)}
        </Text>
        <Text className="font-sans text-sm text-ink-muted">
          {`${formatMoney(clientesEmAtraso.vencidoCentavos)} vencidos`}
        </Text>
      </Card>

      <Card title="Clientes em risco">
        {clientesEmRisco.calculadoEm ? (
          <>
            <Text className="font-sans-semibold text-xl text-ink">
              {`${clientesEmRisco.alto} alto · ${clientesEmRisco.medio} médio`}
            </Text>
            <Text className="font-sans text-sm text-ink-muted">
              {`Calculado em ${formatDay(Date.parse(clientesEmRisco.calculadoEm))}`}
            </Text>
          </>
        ) : (
          <Text className="font-sans text-base text-ink-muted">
            Risco ainda não calculado
          </Text>
        )}
      </Card>

      <Card title="Por vendedor">
        <SalespersonBars entries={summary.porVendedor} />
      </Card>

      <Text className="text-center font-sans text-xs text-ink-muted">
        {ultimaSincronizacao.titulosEm
          ? `Dados do ERP de ${formatDateTime(Date.parse(ultimaSincronizacao.titulosEm))}`
          : "Dados do ERP ainda não sincronizados."}
      </Text>
    </>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-1 rounded-md border border-border bg-surface p-4">
      <Text className="mb-1 font-sans-medium text-sm text-ink-muted">
        {title}
      </Text>
      {children}
    </View>
  );
}

function formatPercent(value: number): string {
  return Math.abs(value).toFixed(1).replace(".", ",");
}

/** The comparison with the previous week, with the arrow also spoken. */
function Variation({ summary }: { summary: WeeklySummary }) {
  const { variacaoPercentual: variation, semanaAnterior } = summary;

  if (variation === null) {
    return (
      <Text className="font-sans text-sm text-ink-muted">
        Sem faturamento na semana anterior para comparar.
      </Text>
    );
  }

  const comparison = `${formatPercent(variation)}% vs semana anterior (${formatMoney(semanaAnterior.faturamentoCentavos)})`;
  const arrow = variation > 0 ? "▲ " : variation < 0 ? "▼ " : "";
  const spoken =
    variation > 0 ? "alta de " : variation < 0 ? "queda de " : "sem variação, ";

  return (
    <Text
      accessibilityLabel={`${spoken}${comparison}`}
      className={`font-sans-medium text-sm ${variation > 0 ? "text-brand" : "text-ink"}`}
    >
      {`${arrow}${comparison}`}
    </Text>
  );
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** One bar per salesperson, as long as their share of the largest revenue. */
function SalespersonBars({ entries }: { entries: SalespersonRevenue[] }) {
  if (entries.length === 0) {
    return (
      <Text className="font-sans text-base text-ink-muted">
        Nenhum faturamento nesta semana.
      </Text>
    );
  }

  const largest = Math.max(
    ...entries.map((entry) => entry.faturamentoCentavos),
  );

  return (
    <View className="gap-3">
      {entries.map((entry) => {
        const share =
          largest > 0
            ? Math.round((entry.faturamentoCentavos / largest) * 100)
            : 0;

        return (
          <View key={entry.codigoVendedor} testID="salesperson-row">
            <View className="mb-1 flex-row justify-between">
              <Text className="font-sans text-sm text-ink">
                {entry.vendedorNome
                  ? firstName(entry.vendedorNome)
                  : "Sem vendedor ativo"}
              </Text>
              <Text className="font-sans-medium text-sm text-ink">
                {formatMoney(entry.faturamentoCentavos)}
              </Text>
            </View>
            <View className="h-2 rounded-full bg-brand-light">
              <View
                testID="salesperson-bar"
                className="h-2 rounded-full bg-brand"
                style={{ width: `${share}%` }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}
