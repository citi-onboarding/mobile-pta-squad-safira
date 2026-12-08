import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Card, ErrorBanner } from "@/shared/components";
import {
  firstName,
  formatDateTime,
  formatDay,
  formatMoney,
  formatTime,
  formatWeekDay,
} from "@/shared/utils";
import { colors } from "@/styles/tokens";

import type { KeptQueryProblem } from "@/shared/hooks";

import { useWeeklySummary } from "../hooks/use-weekly-summary";
import type { SalespersonSales, WeeklySummary } from "../types";
import { SalesGauge } from "./sales-gauge";

const PROBLEM_MESSAGES: Record<KeptQueryProblem, string> = {
  offline: "Erro ao conectar. Confira a conexão e tente novamente.",
  "access-denied": "Acesso só para a gerência.",
  error: "Não foi possível carregar os números da semana.",
};

// Numbers keep fixed-width digits, so amounts line up (DESIGN.md).
const TABULAR = { fontVariant: ["tabular-nums" as const] };

/**
 * "Esta semana": the sales manager's numbers of the current week, read from
 * the portal server (US-016, RN-14, RN-17, RN-20). Pull down to fetch again.
 */
export function WeeklySummaryScreen({
  onOpenRisk,
}: {
  onOpenRisk: () => void;
}) {
  const insets = useSafeAreaInsets();
  const week = useWeeklySummary();
  const fetchedAt = formatTime(week.fetchedAt);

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
          className="font-sans-bold text-title-2 text-ink"
        >
          Esta semana
        </Text>
        {week.summary ? (
          <Text
            accessibilityLabel={`Puxe para atualizar. Atualizado às ${fetchedAt}`}
            className="mt-1 font-sans text-body text-ink-muted"
          >
            {`↓ Puxe para atualizar · atualizado às ${fetchedAt}`}
          </Text>
        ) : null}
      </View>

      {week.isLoading ? (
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
      ) : null}

      {week.problem ? (
        <View className="items-center gap-6 py-12">
          <Text className="text-center font-sans text-body text-ink">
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

      {week.offline ? (
        <ErrorBanner
          message={`Sem conexão. Mostrando os números de ${formatDateTime(week.fetchedAt)}.`}
        />
      ) : null}

      {week.refreshFailed ? (
        <ErrorBanner message="Não foi possível atualizar os números." />
      ) : null}

      {week.summary ? (
        <WeekNumbers summary={week.summary} onOpenRisk={onOpenRisk} />
      ) : null}
    </ScrollView>
  );
}

function WeekNumbers({
  summary,
  onOpenRisk,
}: {
  summary: WeeklySummary;
  onOpenRisk: () => void;
}) {
  const { semana, clientesEmAtraso, clientesEmRisco, ultimaSincronizacao } =
    summary;

  return (
    <>
      <Card
        title={`Vendas da semana · ${formatWeekDay(semana.inicio)} a ${formatWeekDay(semana.fim)}`}
      >
        <SalesGauge
          currentCentavos={summary.vendasCentavos}
          previousCentavos={summary.semanaAnterior.vendasCentavos}
        />
        <Text style={TABULAR} className="font-sans-bold text-title-1 text-ink">
          {formatMoney(summary.vendasCentavos)}
        </Text>
        <Variation summary={summary} />
      </Card>

      <Card title="Clientes em atraso">
        <Text style={TABULAR} className="font-sans-bold text-title-1 text-ink">
          {String(clientesEmAtraso.quantidade)}
        </Text>
        <Text style={TABULAR} className="font-sans text-body text-ink-muted">
          {`${formatMoney(clientesEmAtraso.vencidoCentavos)} vencidos`}
        </Text>
      </Card>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={riskLabel(clientesEmRisco)}
        onPress={onOpenRisk}
      >
        <Card title="Clientes em risco">
          {clientesEmRisco.calculadoEm ? (
            <>
              <Text
                style={TABULAR}
                className="font-sans-bold text-title-2 text-ink"
              >
                {`${clientesEmRisco.alto} alto · ${clientesEmRisco.medio} médio`}
              </Text>
              <Text className="font-sans text-body text-ink-muted">
                {`Calculado em ${formatDay(Date.parse(clientesEmRisco.calculadoEm))}`}
              </Text>
            </>
          ) : (
            <Text className="font-sans text-body text-ink-muted">
              O risco ainda não foi calculado.
            </Text>
          )}
          <Text className="font-sans-semibold text-body text-brand">
            Toque para ver o motivo de cada um
          </Text>
        </Card>
      </Pressable>

      <Card title="Por vendedor">
        <SalespersonBars entries={summary.porVendedor} />
      </Card>

      <Text className="text-center font-sans-semibold text-caption text-ink-muted">
        {ultimaSincronizacao.titulosEm
          ? `Dados do ERP de ${formatDateTime(Date.parse(ultimaSincronizacao.titulosEm))}`
          : "Dados do ERP ainda não sincronizados."}
      </Text>
    </>
  );
}

function riskLabel(risk: WeeklySummary["clientesEmRisco"]): string {
  const counts = risk.calculadoEm
    ? `${risk.alto} alto, ${risk.medio} médio. Calculado em ${formatDay(Date.parse(risk.calculadoEm))}`
    : "O risco ainda não foi calculado";
  return `Clientes em risco. ${counts}. Toque para ver o motivo de cada um.`;
}

function formatPercent(value: number): string {
  return Math.abs(value).toFixed(1).replace(".", ",");
}

/** The comparison with the previous week, with the arrow also spoken. */
function Variation({ summary }: { summary: WeeklySummary }) {
  const { variacaoPercentual: variation, semanaAnterior } = summary;

  if (variation === null) {
    return (
      <Text className="font-sans text-body text-ink-muted">
        {semanaAnterior.vendasCentavos < 0
          ? "Comparação indisponível: saldo de vendas negativo na semana anterior."
          : "Sem vendas na semana anterior para comparar."}
      </Text>
    );
  }

  // The arrow follows the number on screen, so 0,04% reads as no change.
  const shown = Math.round(variation * 10) / 10;
  const comparison = `${formatPercent(variation)}% vs semana anterior (${formatMoney(semanaAnterior.vendasCentavos)})`;
  const arrow = shown > 0 ? "▲ " : shown < 0 ? "▼ " : "";
  const spoken =
    shown > 0 ? "alta de " : shown < 0 ? "queda de " : "sem variação, ";

  return (
    <Text
      accessibilityLabel={`${spoken}${comparison}`}
      style={TABULAR}
      className={`font-sans-semibold text-body ${shown > 0 ? "text-brand" : "text-ink"}`}
    >
      {`${arrow}${comparison}`}
    </Text>
  );
}

/** One bar per salesperson, as long as their share of the largest sales. */
function SalespersonBars({ entries }: { entries: SalespersonSales[] }) {
  if (entries.length === 0) {
    return (
      <Text className="font-sans text-body text-ink-muted">
        Nenhuma venda nesta semana.
      </Text>
    );
  }

  const largest = Math.max(...entries.map((entry) => entry.vendasCentavos));

  return (
    <View className="gap-3">
      {entries.map((entry) => {
        // Negative sales (credit notes) draw an empty bar.
        const share =
          largest > 0
            ? Math.max(0, Math.round((entry.vendasCentavos / largest) * 100))
            : 0;

        return (
          <View key={entry.codigoVendedor} testID="salesperson-row">
            <View className="mb-1 flex-row justify-between">
              <Text className="font-sans text-body text-ink">
                {entry.vendedorNome
                  ? firstName(entry.vendedorNome)
                  : "Sem vendedor ativo"}
              </Text>
              <Text
                style={TABULAR}
                className="font-sans-semibold text-body text-ink"
              >
                {formatMoney(entry.vendasCentavos)}
              </Text>
            </View>
            <View className="h-2 rounded-sm bg-brand-light">
              <View
                testID="salesperson-bar"
                className="h-2 rounded-sm bg-brand"
                style={{ width: `${share}%` }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}
