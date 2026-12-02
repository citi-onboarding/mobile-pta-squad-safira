import type { ReactNode } from "react";
import { Text, View } from "react-native";

/** A surface that groups one piece of information under its title. */
export function Card({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-1 rounded-md border border-border bg-surface p-4">
      <Text className="mb-1 font-sans-semibold text-title-3 text-ink-muted">
        {title}
      </Text>
      {children}
    </View>
  );
}
