import AsyncStorage from "@react-native-async-storage/async-storage";

import { HttpError } from "@/services/http";

import { KEPT_NUMBERS_STORAGE_KEY, clearKeptNumbers, isKeptQuery } from "..";

describe("clearKeptNumbers", () => {
  it("erases the numbers kept on the phone at once", async () => {
    await AsyncStorage.setItem(KEPT_NUMBERS_STORAGE_KEY, '{"clientState":{}}');

    await clearKeptNumbers();

    await expect(
      AsyncStorage.getItem(KEPT_NUMBERS_STORAGE_KEY),
    ).resolves.toBeNull();
  });

  it("leaves other items of the phone storage alone", async () => {
    await AsyncStorage.setItem("another-item", "value");

    await clearKeptNumbers();

    await expect(AsyncStorage.getItem("another-item")).resolves.toBe("value");
  });
});

describe("isKeptQuery", () => {
  const data = { vendasCentavos: 112500 };

  function query(error: unknown) {
    return {
      queryKey: ["weekly-summary"],
      state: { data, error },
    } as unknown as Parameters<typeof isKeptQuery>[0];
  }

  it("keeps the last numbers after a refresh that could not reach the server", () => {
    expect(isKeptQuery(query(new HttpError(0, "Network request failed")))).toBe(
      true,
    );
  });

  it("keeps the notices like the other numbers", () => {
    expect(
      isKeptQuery({
        queryKey: ["notices"],
        state: { data: { contratos: [], pedidos: [] }, error: null },
      } as unknown as Parameters<typeof isKeptQuery>[0]),
    ).toBe(true);
  });

  it.each([401, 403])(
    "does not keep numbers the server refused with %i",
    (status) => {
      expect(isKeptQuery(query(new HttpError(status, "Refused")))).toBe(false);
    },
  );
});
