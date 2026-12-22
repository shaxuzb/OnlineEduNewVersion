import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Ball from "@/src/components/ui/Ball";
import Button from "@/src/components/ui/Button";
import Floating from "@/src/components/ui/Floating";
import { useAuth } from "@/src/context/AuthContext";
import { s, usePalette } from "@/src/theme";
import { useRegister } from "../../context/RegisterContext";

/** Last register step: the account is ready, one tap signs in. */
const SuccessScreen: React.FC = () => {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { registerData, resetRegistration } = useRegister();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleLogin = async () => {
    setIsSigningIn(true);
    // Auto-login with registered credentials
    await login(
      registerData.userName || registerData.email,
      registerData.password,
    );
    setIsSigningIn(false);
    resetRegistration();
  };

  return (
    <LinearGradient
      colors={palette.header}
      start={{ x: 0.35, y: 0 }}
      end={{ x: 0.65, y: 1 }}
      style={[
        styles.root,
        {
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom, s(16)) + s(24),
        },
      ]}
    >
      <Ball tone="blue" size={s(18)} style={styles.ballA} />
      <Ball tone="violet" size={s(24)} style={styles.ballB} />
      <Ball tone="amber" size={s(14)} style={styles.ballC} />

      <View style={styles.center}>
        <Appear kind="pop">
          <Floating>
            <Art name="done" size={280} />
          </Floating>
        </Appear>
        <Appear delay={160} style={styles.texts}>
          <AppText
            accessibilityRole="header"
            size={32}
            weight="bold"
            color="white"
            align="center"
          >
            {`Tabriklaymiz, ${registerData.firstName}!`}
          </AppText>
          <AppText
            size={17}
            color="white"
            align="center"
            style={styles.subtitle}
          >
            Hisobingiz tayyor. Birinchi darsni boshlash vaqti keldi.
          </AppText>
        </Appear>
      </View>

      <Appear delay={280}>
        <Button
          title="Darslarni boshlash"
          variant="secondary"
          trailingIcon="arrowRight"
          loading={isSigningIn}
          disabled={isSigningIn}
          onPress={() => void handleLogin()}
        />
      </Appear>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: s(24) },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  texts: { alignItems: "center", gap: s(8), marginTop: s(14) },
  subtitle: { maxWidth: s(290), opacity: 0.92 },
  ballA: { position: "absolute", left: s(40), top: s(190) },
  ballB: { position: "absolute", right: s(36), top: s(160) },
  ballC: { position: "absolute", left: s(30), top: s(418) },
});

export default SuccessScreen;
