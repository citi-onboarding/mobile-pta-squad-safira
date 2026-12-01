import { Text } from "react-native";

import { renderWithProviders, screen } from "@test/render";

import { Card } from "../card";

describe("Card", () => {
  it("shows the title above the content", async () => {
    await renderWithProviders(
      <Card title="Clientes em atraso">
        <Text>7</Text>
      </Card>,
    );

    expect(screen.getByText("Clientes em atraso")).toBeOnTheScreen();
    expect(screen.getByText("7")).toBeOnTheScreen();
  });
});
