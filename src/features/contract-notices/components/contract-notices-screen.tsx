import { useState } from "react";
import { Text, View } from "react-native";

import { Button, ErrorBanner, KeptDataScreen } from "@/shared/components";
import { formatCalendarDate, formatMoney } from "@/shared/utils";

import {
  noticeProblem,
  useContractNotices,
  useMarkNoticeHandled,
} from "../hooks/use-contract-notices";
import type {
  NoticeContract,
  NoticeProblem,
  Notices,
  WaitingOrder,
} from "../types";

const BLOCKING_WARNING = "Ao vencer, o cliente fica bloqueado no ERP.";
const WAITING_FOR_FINANCE = "Há mais de 1 dia útil";

// The same messages as the portal, chosen by `codigo`.
const PROBLEM_MESSAGES: Record<NoticeProblem, string> = {
  AVISO_JA_TRATADO: "Este aviso já foi tratado.",
  CONTRATO_SEM_AVISO: "Este contrato não tem mais aviso para tratar.",
};
const MARK_FAILED =
  "Não foi possível marcar o aviso como tratado. Tente de novo.";

function statusLine(contract: NoticeContract): string {
  const date = formatCalendarDate(contract.dataLimiteAviso);
  return contract.situacao === "AVISAR"
    ? `Contrato ${contract.numero} · Avisar até ${date}`
    : `Contrato ${contract.numero} · Prazo de aviso vencido em ${date}`;
}

/**
 * "Avisos": the contracts that need a notice decision, with "Marcar como
 * tratado", and the orders waiting for finance (E03). Pull to refresh.
 */
export function ContractNoticesScreen() {
  const { notices, ...state } = useContractNotices();

  return (
    <KeptDataScreen
      testID="contract-notices-scroll"
      title="Avisos"
      errorMessage="Não foi possível carregar os avisos."
      state={state}
      hasData={notices !== undefined}
    >
      {notices ? <NoticeList notices={notices} /> : null}
    </KeptDataScreen>
  );
}

function NoticeList({ notices }: { notices: Notices }) {
  const mark = useMarkNoticeHandled();
  const [asking, setAsking] = useState<string | null>(null);

  const problem = mark.isError ? noticeProblem(mark.error) : null;
  const failure = mark.isError ? (
    <ErrorBanner message={problem ? PROBLEM_MESSAGES[problem] : MARK_FAILED} />
  ) : null;

  // A refusal of the last notice still says why, above the empty text.
  if (notices.contratos.length === 0 && notices.pedidos.length === 0) {
    return (
      <>
        {failure}
        <Text className="font-sans text-body text-ink">
          Nenhum aviso pendente.
        </Text>
      </>
    );
  }

  return (
    <>
      {failure}
      {notices.contratos.map((contract) => (
        <ContractEntry
          key={contract.id}
          contract={contract}
          asking={asking === contract.id}
          pending={mark.isPending}
          // Resetting a mark in flight would lose its answer.
          onAsk={() => {
            if (mark.isPending) return;
            mark.reset();
            setAsking(contract.id);
          }}
          onCancel={() => setAsking(null)}
          onConfirm={() =>
            mark.mutate(contract.id, {
              onSettled: (_, error) => {
                if (!error || noticeProblem(error) !== null) setAsking(null);
              },
            })
          }
        />
      ))}
      {notices.pedidos.map((order) => (
        <OrderEntry key={order.id} order={order} />
      ))}
    </>
  );
}

function ContractEntry({
  contract,
  asking,
  pending,
  onAsk,
  onCancel,
  onConfirm,
}: {
  contract: NoticeContract;
  asking: boolean;
  pending: boolean;
  onAsk: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const line = statusLine(contract);

  return (
    <View
      testID={`notice-contract-${contract.id}`}
      className="gap-3 rounded-md border border-border bg-surface p-4"
    >
      <View
        accessible
        accessibilityLabel={`${contract.cliente.razaoSocial} ${line}. ${BLOCKING_WARNING}`}
        className="gap-1"
      >
        <Text className="font-sans-semibold text-title-3 text-ink">
          {contract.cliente.razaoSocial}
        </Text>
        <Text className="font-sans text-body text-ink-muted">{line}</Text>
        <Text className="font-sans text-caption text-ink">
          {BLOCKING_WARNING}
        </Text>
      </View>
      {asking ? (
        <View className="gap-3 rounded-md border border-ink p-3">
          <Text className="font-sans-semibold text-body text-ink">
            {`Marcar o aviso do contrato ${contract.numero} como tratado?`}
          </Text>
          <Button label="Confirmar" loading={pending} onPress={onConfirm} />
          <Button
            label="Cancelar"
            variant="secondary"
            disabled={pending}
            onPress={onCancel}
          />
        </View>
      ) : (
        <Button
          label="Marcar como tratado"
          accessibilityLabel={`Marcar como tratado o aviso do contrato ${contract.numero}`}
          variant="secondary"
          disabled={pending}
          onPress={onAsk}
        />
      )}
    </View>
  );
}

function OrderEntry({ order }: { order: WaitingOrder }) {
  const salesperson = `Vendedor: ${order.vendedor.nome}`;
  const total = formatMoney(order.totalCentavos);

  return (
    <View
      testID={`notice-order-${order.id}`}
      accessible
      accessibilityLabel={`${WAITING_FOR_FINANCE}. ${order.cliente.razaoSocial}. ${salesperson}. ${total}.`}
      className="gap-1 rounded-md border border-border bg-surface p-4"
    >
      <Text className="self-start rounded-md bg-brand-light px-2 font-sans-semibold text-caption text-ink">
        {WAITING_FOR_FINANCE}
      </Text>
      <Text className="font-sans-semibold text-title-3 text-ink">
        {order.cliente.razaoSocial}
      </Text>
      <Text className="font-sans text-body text-ink-muted">{salesperson}</Text>
      <Text className="font-sans text-body text-ink">{total}</Text>
    </View>
  );
}
