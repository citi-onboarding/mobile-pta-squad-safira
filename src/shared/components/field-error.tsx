import { Text, View } from "react-native";

import { AlertIcon } from "./alert-icon";

/** The problem of one field, under the field, with the warning sign. */
export function FieldError({ message }: { message: string }) {
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="mt-2 flex-row items-center gap-1.5"
    >
      <AlertIcon size={14} />
      <Text className="flex-1 font-sans text-body text-danger">{message}</Text>
    </View>
  );
}
