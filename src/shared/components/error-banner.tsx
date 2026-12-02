import { Text, View } from "react-native";

import { AlertIcon } from "./alert-icon";

/**
 * An error that concerns the whole screen (DESIGN.md banner-error): icon, red
 * outline, and an alert role so the screen reader announces it on Android and
 * on iOS. Red is for errors only.
 */
export function ErrorBanner({ message }: { message: string }) {
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="flex-row items-start gap-2 rounded-md border border-danger bg-danger-surface px-4 py-3"
    >
      <View className="pt-0.5">
        <AlertIcon />
      </View>
      <Text className="flex-1 font-sans text-body text-danger">{message}</Text>
    </View>
  );
}
