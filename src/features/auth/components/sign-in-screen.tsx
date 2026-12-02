import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Logo from "@/assets/images/brand/logo-empilhada.svg";
import { Button, ErrorBanner, FieldError } from "@/shared/components";
import { colors } from "@/styles/tokens";

import {
  signInErrorMessage,
  useDismissAccessDenied,
  useKnownSession,
  useSignIn,
} from "../hooks/use-session";
import {
  INVALID_EMAIL_MESSAGE,
  MANAGER_ONLY_MESSAGE,
  MISSING_EMAIL_MESSAGE,
  MISSING_PASSWORD_MESSAGE,
  WRONG_CREDENTIALS_MESSAGE,
} from "../messages";

type FieldErrors = { email?: string; senha?: string };

// A simple shape check, the same as the portal's; the back end decides whether
// the account exists.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkFields(email: string, senha: string): FieldErrors {
  const errors: FieldErrors = {};

  if (!email) errors.email = MISSING_EMAIL_MESSAGE;
  else if (!EMAIL_SHAPE.test(email)) errors.email = INVALID_EMAIL_MESSAGE;
  if (!senha) errors.senha = MISSING_PASSWORD_MESSAGE;

  return errors;
}

// Fields are outlined with the `input` token, which keeps 3:1 against the
// surface and the page; a field in error is outlined in Pitanga (DESIGN.md).
function inputClass(hasError: boolean): string {
  return `min-h-12 rounded-md border bg-surface px-4 py-3 font-sans text-body text-ink ${
    hasError ? "border-danger" : "border-input"
  }`;
}

/**
 * Sign-in of the manager app with the portal's email and password (US-016).
 * Where to go after it is the route guard's job: this screen only signs in.
 */
export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { accessDenied } = useKnownSession();
  const signIn = useSignIn();
  const dismissAccessDenied = useDismissAccessDenied();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function submit() {
    const trimmedEmail = email.trim();
    const errors = checkFields(trimmedEmail, senha);

    dismissAccessDenied();
    setFieldErrors(errors);
    if (errors.email || errors.senha) return;

    signIn.mutate({ email: trimmedEmail, senha });
  }

  const serverError = signIn.isError ? signInErrorMessage(signIn.error) : null;
  const banner = serverError ?? (accessDenied ? MANAGER_ONLY_MESSAGE : null);
  // Only refused credentials mark both fields; a server or network failure
  // says nothing about what was typed.
  const credentialsRefused = serverError === WRONG_CREDENTIALS_MESSAGE;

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
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel="DistriLux"
            className="mb-6"
          >
            <Logo width={160} height={68} />
          </View>
          <Text
            accessibilityRole="header"
            className="font-sans-bold text-title-2 text-ink"
          >
            Comercial
          </Text>
          <Text className="mt-2 text-center font-sans text-body text-ink-muted">
            Entre com o mesmo e-mail e senha do portal.
          </Text>
        </View>

        <Text className="mb-2 font-sans-semibold text-body text-ink">
          E-mail
        </Text>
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
          className={inputClass(
            Boolean(fieldErrors.email) || credentialsRefused,
          )}
        />
        {fieldErrors.email ? <FieldError message={fieldErrors.email} /> : null}

        <Text className="mb-2 mt-4 font-sans-semibold text-body text-ink">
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
          className={inputClass(
            Boolean(fieldErrors.senha) || credentialsRefused,
          )}
        />
        {fieldErrors.senha ? <FieldError message={fieldErrors.senha} /> : null}

        {banner ? (
          <View className="mt-4">
            <ErrorBanner message={banner} />
          </View>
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
