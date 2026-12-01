import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import logo from "@/assets/images/icon.png";
import { Button } from "@/shared/components";
import { colors } from "@/styles/tokens";

import {
  useKnownSession,
  signInErrorMessage,
  useSignIn,
} from "../hooks/use-session";
import {
  MANAGER_ONLY_MESSAGE,
  MISSING_EMAIL_MESSAGE,
  MISSING_PASSWORD_MESSAGE,
} from "../messages";

const inputClass =
  "min-h-12 rounded-md border border-border bg-surface px-4 py-3 font-sans text-base text-ink";

/**
 * Sign-in of the manager app with the portal's email and password (US-016).
 * Where to go after it is the route guard's job: this screen only signs in.
 */
export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { accessDenied } = useKnownSession();
  const signIn = useSignIn();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [missingField, setMissingField] = useState<string | null>(null);

  function submit() {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) return setMissingField(MISSING_EMAIL_MESSAGE);
    if (!senha) return setMissingField(MISSING_PASSWORD_MESSAGE);

    setMissingField(null);
    signIn.mutate({ email: trimmedEmail, senha });
  }

  const message =
    missingField ??
    (signIn.isError ? signInErrorMessage(signIn.error) : null) ??
    (accessDenied ? MANAGER_ONLY_MESSAGE : null);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
        }}
        contentContainerClassName="px-6"
      >
        <View className="mb-8 items-center">
          <Image
            source={logo}
            accessible
            accessibilityRole="image"
            accessibilityLabel="DistriLux"
            className="mb-6 h-20 w-20 rounded-md"
          />
          <Text
            accessibilityRole="header"
            className="font-sans-semibold text-2xl text-ink"
          >
            Comercial
          </Text>
          <Text className="mt-2 text-center font-sans text-base text-ink-muted">
            Entre com o mesmo e-mail e senha do portal.
          </Text>
        </View>

        <Text className="mb-2 font-sans-medium text-sm text-ink">E-mail</Text>
        <TextInput
          accessibilityLabel="E-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="nome@distrilux.com.br"
          placeholderTextColor={colors.ink.muted}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          textContentType="username"
          returnKeyType="next"
          editable={!signIn.isPending}
          className={inputClass}
        />

        <Text className="mb-2 mt-4 font-sans-medium text-sm text-ink">
          Senha
        </Text>
        <TextInput
          accessibilityLabel="Senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
          editable={!signIn.isPending}
          className={inputClass}
        />

        {message ? (
          <Text
            accessibilityLiveRegion="polite"
            className="mt-4 rounded-md bg-danger-surface px-4 py-3 font-sans text-sm text-danger"
          >
            {message}
          </Text>
        ) : null}

        <View className="mt-6">
          <Button
            label={signIn.isPending ? "Entrando…" : "Entrar"}
            onPress={submit}
            disabled={signIn.isPending}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
