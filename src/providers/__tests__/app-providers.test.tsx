import { useFonts } from "@expo-google-fonts/inter";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClientContext, useQuery } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useContext } from "react";
import { Text } from "react-native";

import { TEST_METRICS, render, screen, waitFor } from "@test/render";

import { KEPT_NUMBERS_STORAGE_KEY } from "@/shared/storage";
import { colors } from "@/styles/tokens";

import { AppProviders } from "../app-providers";

/**
 * This test is shallow on purpose: it does not verify product behaviour, it
 * verifies that the provider tree mounts. That is what catches a broken or
 * missing provider before the whole app boots to a black screen.
 *
 * It uses the plain `render` rather than `renderWithProviders` because
 * `AppProviders` itself is the subject under test.
 */

function mount() {
  return render(
    <AppProviders initialMetrics={TEST_METRICS}>
      <Text>content</Text>
    </AppProviders>,
  );
}

describe("AppProviders", () => {
  afterEach(() => {
    jest.mocked(useFonts).mockReturnValue([true, null]);
  });

  it("renders the children once the fonts have loaded", async () => {
    await mount();

    await waitFor(() => expect(screen.getByText("content")).toBeOnTheScreen());
  });

  it("paints the native background with the background token", async () => {
    await mount();

    await waitFor(() =>
      expect(SystemUI.setBackgroundColorAsync).toHaveBeenCalledWith(
        colors.background,
      ),
    );
  });

  it("hides the splash screen once the fonts have loaded", async () => {
    await mount();

    await waitFor(() => expect(SplashScreen.hideAsync).toHaveBeenCalled());
  });

  it("loads Inter in the light, regular, medium, semibold and bold faces", async () => {
    await mount();

    expect(useFonts).toHaveBeenCalledWith({
      Inter_300Light: "Inter_300Light",
      Inter_400Regular: "Inter_400Regular",
      Inter_500Medium: "Inter_500Medium",
      Inter_600SemiBold: "Inter_600SemiBold",
      Inter_700Bold: "Inter_700Bold",
    });
  });

  it("keeps the splash and renders nothing while Inter is loading", async () => {
    jest.mocked(useFonts).mockReturnValue([false, null]);

    await mount();

    expect(screen.queryByText("content")).not.toBeOnTheScreen();
    expect(SplashScreen.hideAsync).not.toHaveBeenCalled();
  });
  it("gives the app a query client for server data", async () => {
    function QueryClientProbe() {
      const client = useContext(QueryClientContext);
      return <Text>{client ? "query client" : "no query client"}</Text>;
    }

    await render(
      <AppProviders initialMetrics={TEST_METRICS}>
        <QueryClientProbe />
      </AppProviders>,
    );

    await waitFor(() =>
      expect(screen.getByText("query client")).toBeOnTheScreen(),
    );
  });

  describe("numbers kept on the phone", () => {
    const FETCHED_AT = Date.parse("2026-12-08T12:30:00.000Z");

    function ServerData({ online }: { online: boolean }) {
      const week = useQuery({
        queryKey: ["weekly-summary"],
        queryFn: () =>
          online
            ? Promise.resolve({ vendasCentavos: 112500 })
            : new Promise<never>(() => undefined),
      });
      const session = useQuery({
        queryKey: ["auth", "session"],
        queryFn: () =>
          Promise.resolve({ user: { nome: "Fernanda Cavalcanti" } }),
      });

      return (
        <Text>
          {week.data
            ? `kept ${week.data.vendasCentavos} at ${week.dataUpdatedAt}`
            : "no numbers"}
          {session.data ? " · session" : ""}
        </Text>
      );
    }

    async function keptItem() {
      return AsyncStorage.getItem(KEPT_NUMBERS_STORAGE_KEY);
    }

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it("keeps the weekly numbers and never the session", async () => {
      jest.spyOn(Date, "now").mockReturnValue(FETCHED_AT);
      await render(
        <AppProviders initialMetrics={TEST_METRICS}>
          <ServerData online />
        </AppProviders>,
      );
      await waitFor(() =>
        expect(screen.getByText(/· session/)).toBeOnTheScreen(),
      );

      await waitFor(() => expect(keptItem()).resolves.toContain("112500"), {
        timeout: 3000,
      });
      const kept = (await keptItem()) ?? "";
      expect(kept).not.toContain("Fernanda");
      expect(kept).not.toContain('"auth"');
    });

    it("restores the kept numbers with their fetch time on the next start", async () => {
      jest.spyOn(Date, "now").mockReturnValue(FETCHED_AT);
      const first = await render(
        <AppProviders initialMetrics={TEST_METRICS}>
          <ServerData online />
        </AppProviders>,
      );
      await waitFor(() => expect(keptItem()).resolves.toContain("112500"), {
        timeout: 3000,
      });
      first.unmount();

      await render(
        <AppProviders initialMetrics={TEST_METRICS}>
          <ServerData online={false} />
        </AppProviders>,
      );

      expect(
        await screen.findByText(new RegExp(`kept 112500 at ${FETCHED_AT}`)),
      ).toBeOnTheScreen();
    });
  });
});
