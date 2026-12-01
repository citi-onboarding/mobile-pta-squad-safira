import { formatMoney } from "../format-money";

// Intl separates the currency symbol with a no-break space; compare on the
// visible text.
const visible = (text: string) => text.replace(/ /g, " ");

describe("formatMoney", () => {
  it("shows cents as reais with cents", () => {
    expect(visible(formatMoney(41234556))).toBe("R$ 412.345,56");
  });

  it("keeps the cents when the amount is whole", () => {
    expect(visible(formatMoney(100000))).toBe("R$ 1.000,00");
  });

  it("shows zero as R$ 0,00", () => {
    expect(visible(formatMoney(0))).toBe("R$ 0,00");
  });
});
