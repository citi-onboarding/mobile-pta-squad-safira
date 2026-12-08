import { Tabs } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ManagerHeader } from "@/features/auth";
import { colors } from "@/styles/tokens";

// The routes of a signed-in sales manager, under the greeting and "Sair", with
// the tabs "Início" and "Risco". The root layout only opens this group for a
// GERENTE session (Stack.Protected).
export default function AppLayout() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <ManagerHeader />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.brand.DEFAULT,
          tabBarInactiveTintColor: colors.ink.muted,
          tabBarIcon: () => null,
          tabBarIconStyle: { display: "none" },
          tabBarLabelStyle: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom,
            height: 48 + insets.bottom,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{ title: "Início", tabBarAccessibilityLabel: "Início" }}
        />
        <Tabs.Screen
          name="risco"
          options={{ title: "Risco", tabBarAccessibilityLabel: "Risco" }}
        />
      </Tabs>
    </View>
  );
}
