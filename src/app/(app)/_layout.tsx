import { Slot } from "expo-router";
import { View } from "react-native";

import { ManagerHeader } from "@/features/auth";

// The routes of a signed-in sales manager, under the greeting and "Sair". The
// root layout only opens this group for a GERENTE session (Stack.Protected).
export default function AppLayout() {
  return (
    <View className="flex-1 bg-background">
      <ManagerHeader />
      <Slot />
    </View>
  );
}
