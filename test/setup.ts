/**
 * Global test setup, loaded before every suite.
 *
 * The mocks below cover native modules that do not exist in the Jest
 * environment. Without them, any test that mounts the provider tree would fail
 * for reasons unrelated to what it is testing.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn().mockResolvedValue(undefined),
  hideAsync: jest.fn().mockResolvedValue(undefined),
  setOptions: jest.fn(),
}));

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: jest.fn().mockResolvedValue(undefined),
}));

// `useFonts` is a jest.fn so tests can simulate the typeface still loading.
jest.mock("@expo-google-fonts/inter", () => ({
  useFonts: jest.fn(() => [true, null]),
  Inter_300Light: "Inter_300Light",
  Inter_400Regular: "Inter_400Regular",
  Inter_500Medium: "Inter_500Medium",
  Inter_600SemiBold: "Inter_600SemiBold",
  Inter_700Bold: "Inter_700Bold",
}));

// AsyncStorage is a native module; its package ships an in-memory stand-in.
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);

// Every test starts with clean mocks and an empty phone storage.
afterEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});
