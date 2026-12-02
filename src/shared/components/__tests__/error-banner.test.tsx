import { renderWithProviders, screen } from "@test/render";

import { ErrorBanner } from "../error-banner";

describe("ErrorBanner", () => {
  it("shows the message as an alert the screen reader announces", async () => {
    await renderWithProviders(
      <ErrorBanner message="E-mail ou senha incorretos." />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "E-mail ou senha incorretos.",
    );
  });
});
