import { useNavigation } from "@react-navigation/native";
import { alertService } from "@/src/components/alert/alertService";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useRef, useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Ball from "@/src/components/ui/Ball";
import Button from "@/src/components/ui/Button";
import Field from "@/src/components/ui/Field";
import Floating from "@/src/components/ui/Floating";
import TextButton from "@/src/components/ui/TextButton";
import { useAuth } from "@/src/context/AuthContext";
import type { AuthStackParamList } from "@/src/navigation/authTypes";
import { radius, s, usePalette } from "@/src/theme";
import SupportModal from "../../components/SupportModal";
import { liteShadow } from "@/src/utils/devicePerformance";

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [supportModal, setSupportModal] = useState(false);
  const passwordRef = useRef<TextInput>(null);
  const { login, isLoginLoading } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const palette = usePalette();
  const insets = useSafeAreaInsets();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alertService.open({
        type: "error",
        description: "Iltimos, barcha maydonlarni to'ldiring",
        showCancel: false,
      });
      return;
    }

    const success = await login(email, password);

    if (typeof success === "object") {
      if (success.status === 403) {
        setSupportModal(true);
      } else {
        alertService.open({
          type: "error",
          description: "Login yoki parol noto'g'ri",
          showCancel: false,
        });
      }
      return;
    }

    if (!success) {
      alertService.open({
        type: "error",
        description: "Login yoki parol noto'g'ri",
        showCancel: false,
      });
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.sheet[1] }]}>
      <KeyboardAwareScrollView
        ScrollViewComponent={ScrollView}
        bottomOffset={s(24)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient
          colors={palette.header}
          start={{ x: 0.35, y: 0 }}
          end={{ x: 0.65, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + s(30) }]}
        >
          <Ball tone="blue" size={s(18)} style={styles.ballA} />
          <Ball tone="violet" size={s(24)} style={styles.ballB} />
          <Ball tone="blue" size={s(14)} style={styles.ballC} />
          <Appear kind="pop">
            <Art name="logo" size={206} height={45} />
          </Appear>
          <Appear kind="pop" delay={120}>
            <Floating>
              <Art name="notebook" size={196} />
            </Floating>
          </Appear>
        </LinearGradient>

        <LinearGradient
          colors={palette.sheet}
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, s(12)) + s(16) },
          ]}
        >
          <Appear delay={80} style={styles.form}>
            <AppText
              accessibilityRole="header"
              size={27}
              weight="bold"
              color="heading"
              align="center"
            >
              Xush kelibsiz!
            </AppText>
            <Field
              label="Login"
              icon="user"
              placeholder="Telefon yoki foydalanuvchi nomi"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              editable={!isLoginLoading}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <Field
              ref={passwordRef}
              label="Parol"
              icon="lock"
              password
              placeholder="Parolni kiriting"
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              editable={!isLoginLoading}
              returnKeyType="go"
              onSubmitEditing={() => void handleLogin()}
            />
            <TextButton
              title="Parolni unutdingizmi?"
              onPress={() => navigation.navigate("ResetPassword")}
              style={styles.forgot}
            />
            <Button
              title="Kirish"
              onPress={() => void handleLogin()}
              loading={isLoginLoading}
              disabled={isLoginLoading}
            />
            <View style={styles.register}>
              <AppText size={15} color="muted">
                Hisobingiz yo‘qmi?
              </AppText>
              <TextButton
                title="Ro‘yxatdan o‘tish"
                onPress={() => navigation.navigate("Register")}
              />
            </View>
          </Appear>
        </LinearGradient>
      </KeyboardAwareScrollView>

      <SupportModal
        visible={supportModal}
        onClose={() => setSupportModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: {
    alignItems: "center",
    paddingBottom: radius.xl + s(4),
    gap: s(4),
  },
  ballA: { position: "absolute", left: s(44), top: s(120) },
  ballB: { position: "absolute", right: s(42), top: s(96) },
  ballC: { position: "absolute", right: s(76), top: s(250) },
  sheet: {
    flexGrow: 1,
    marginTop: -radius.xl,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    boxShadow: liteShadow("0px -10px 30px 0px rgba(10, 40, 150, 0.16)"),
  },
  form: { paddingHorizontal: s(20), paddingTop: s(26), gap: s(15) },
  forgot: { alignSelf: "flex-end", marginTop: -s(4) },
  register: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: s(6),
  },
});

export default LoginScreen;
