const moneyFormat = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

// The ERP works in cents (RN-13); every amount on screen goes through here,
// always with cents (R$ 1.234,56), the same as the portal.
export function formatMoney(cents: number): string {
  return moneyFormat.format(cents / 100);
}
