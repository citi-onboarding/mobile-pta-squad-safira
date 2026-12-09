import { Text, View } from "react-native";

import { KeptDataScreen } from "@/shared/components";
import { firstName, formatCalendarDate, formatDay } from "@/shared/utils";

import { useChurnRisk } from "../hooks/use-churn-risk";
import type { ChurnRiskItem, ChurnRiskList, ContactResult } from "../types";

// The same labels as the portal's contact form.
const CONTACT_RESULTS: Record<ContactResult, string> = {
  VAI_VOLTAR_A_COMPRAR: "Vai voltar a comprar",
  SEM_INTERESSE: "Sem interesse",
  PROBLEMA_COM_A_DISTRILUX: "Problema com a DistriLux",
  SEM_RESPOSTA: "Não atendeu",
  CLIENTE_PERDIDO: "Cliente perdido",
};

/** "Contato em DD/MM: {result}", or nothing for a contact with no result. */
function contactLine({ contato }: ChurnRiskItem): string | null {
  if (!contato?.resultado) return null;
  const day = formatDay(Date.parse(contato.em)).slice(0, 5);
  return `Contato em ${day}: ${CONTACT_RESULTS[contato.resultado]}`;
}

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
  const { list, ...state } = useChurnRisk();

  return (
    <KeptDataScreen
      testID="churn-risk-scroll"
      title="Clientes em risco"
      errorMessage="Não foi possível carregar os clientes em risco."
      state={state}
      hasData={list !== undefined}
    >
      {list ? <RiskList list={list} /> : null}
    </KeptDataScreen>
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
  const contact = contactLine(item);
  const label = [
    `Risco ${band.toLowerCase()}`,
    item.cliente.razaoSocial,
    purchase,
    item.motivoPrincipal.replace(/\.$/, ""),
    item.contatoAtrasado ? "Contato atrasado" : null,
    contact,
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
      {contact ? (
        <Text className="font-sans text-body text-ink-muted">{contact}</Text>
      ) : null}
    </View>
  );
}
