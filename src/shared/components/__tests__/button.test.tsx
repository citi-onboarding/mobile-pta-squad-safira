import { fireEvent, renderWithProviders, screen } from "@test/render";

import { colors } from "@/styles/tokens";

import { Button } from "../button";

describe("Button", () => {
  it("shows the label and fires onPress", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Save" onPress={onPress} testID="btn" />,
    );

    expect(screen.getByText("Save")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("btn"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not fire onPress while disabled", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Save" onPress={onPress} disabled testID="btn" />,
    );

    fireEvent.press(screen.getByTestId("btn"));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByTestId("btn")).toBeDisabled();
  });

  it("swaps the label for a spinner while loading", async () => {
    await renderWithProviders(<Button label="Save" loading testID="btn" />);

    expect(screen.queryByText("Save")).not.toBeOnTheScreen();
    expect(screen.getByTestId("btn-loading")).toBeOnTheScreen();
  });

  it("marks the button as busy while loading", async () => {
    await renderWithProviders(<Button label="Save" loading testID="btn" />);

    expect(screen.getByTestId("btn")).toBeBusy();
    expect(screen.getByTestId("btn")).toBeDisabled();
  });

  it("keeps its name for a screen reader while loading", async () => {
    await renderWithProviders(<Button label="Save" loading />);

    expect(screen.getByRole("button", { name: "Save" })).toBeBusy();
  });

  it("is read with a longer label when one is given", async () => {
    await renderWithProviders(
      <Button label="Save" accessibilityLabel="Save the order 42" />,
    );

    expect(
      screen.getByRole("button", { name: "Save the order 42" }),
    ).toBeOnTheScreen();
    expect(screen.getByText("Save")).toBeOnTheScreen();
  });

  it.each([
    ["primary", colors.ink.inverse],
    ["secondary", colors.brand.DEFAULT],
    ["ghost", colors.brand.DEFAULT],
  ] as const)(
    "colors the %s spinner so it stands out from the button",
    async (variant, color) => {
      await renderWithProviders(
        <Button label="Save" loading variant={variant} testID="btn" />,
      );

      expect(screen.getByTestId("btn-loading")).toHaveProp("color", color);
    },
  );

  // NativeWind leaves className as a prop under Jest; the token test checks
  // the values and the contrast of these classes (design D7).
  it.each(["primary", "secondary", "ghost"] as const)(
    "shows a disabled %s button in Névoa with Ardósia text",
    async (variant) => {
      await renderWithProviders(
        <Button label="Save" variant={variant} disabled testID="btn" />,
      );

      expect(screen.getByTestId("btn").props.className).toContain(
        "bg-disabled",
      );
      expect(screen.getByTestId("btn").props.className).not.toContain(
        "opacity-50",
      );
      expect(screen.getByText("Save").props.className).toContain(
        "text-on-disabled",
      );
    },
  );

  it("writes the label in the semibold body style", async () => {
    await renderWithProviders(<Button label="Save" testID="btn" />);

    expect(screen.getByText("Save").props.className).toContain(
      "font-sans-semibold text-body",
    );
  });
});
