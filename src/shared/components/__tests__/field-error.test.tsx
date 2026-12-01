import { renderWithProviders, screen } from "@test/render";

import { FieldError } from "../field-error";

describe("FieldError", () => {
  it("shows the problem of the field as an alert", async () => {
    await renderWithProviders(<FieldError message="Preencha a senha." />);

    expect(screen.getByRole("alert")).toHaveTextContent("Preencha a senha.");
  });
});
