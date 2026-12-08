import AsyncStorage from "@react-native-async-storage/async-storage";

import { KEPT_NUMBERS_STORAGE_KEY, clearKeptNumbers } from "..";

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
