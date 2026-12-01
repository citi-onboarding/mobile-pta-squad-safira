import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components";

import { useKnownSession, useSignOut } from "../hooks/use-session";

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** Greets the signed-in sales manager and lets her sign out. */
export function ManagerHeader() {
  const insets = useSafeAreaInsets();
  const { user } = useKnownSession();
  const signOut = useSignOut();

  return (
    <View
      style={{ paddingTop: insets.top + 8 }}
      className="flex-row items-center justify-between border-b border-border bg-surface px-6 pb-3"
    >
      <Text className="font-sans-medium text-base text-ink">
        {user ? `Olá, ${firstName(user.nome)}` : ""}
      </Text>
      <Button
        label="Sair"
        variant="ghost"
        onPress={() => signOut.mutate()}
        disabled={signOut.isPending}
      />
    </View>
  );
}
