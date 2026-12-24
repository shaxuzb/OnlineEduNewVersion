import { useNavigation } from "@react-navigation/native";
import React, { memo, useCallback, useMemo, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import GradientSurface from "@/src/components/ui/GradientSurface";
import { alertService } from "@/src/components/alert/alertService";
import Dialog from "@/src/components/dialog/Dialog";
import {
  CollapsibleScreen,
  HeroScrollView,
  useSheetContentStyle,
} from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Ball from "@/src/components/ui/Ball";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import GlassButton from "@/src/components/ui/GlassButton";
import TextButton from "@/src/components/ui/TextButton";
import Toggle from "@/src/components/ui/Toggle";
import { useAuth } from "@/src/context/AuthContext";
import { authScreens } from "@/src/modules/auth";
import { useTheme } from "@/src/context/ThemeContext";
import { useGeo } from "@/src/hooks/useGeo";
import { useSession } from "@/src/hooks/useSession";
import { gloss, s, usePalette } from "@/src/theme";
import Avatar from "@/src/components/ui/Avatar";
import MenuRow from "../../components/MenuRow";

const TELEGRAM_URL = "https://t.me/bobomurod_math";
const SUPPORT_PHONE_NUMBER = "+998934620036";
const SUPPORT_PHONE_DISPLAY = "+998 93 462 00 36";

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return [date.getDate(), date.getMonth() + 1]
    .map((part) => String(part).padStart(2, "0"))
    .concat(String(date.getFullYear()))
    .join(".");
};

function ProfileScreen() {
  const navigation = useNavigation<any>();
  const palette = usePalette();
  const { isDark, setThemeMode } = useTheme();
  const { user, plan, logout } = useAuth();
  const { isSuperAdmin, isAdmin } = useSession();
  const { countryCode } = useGeo();
  const [isContactOpen, setIsContactOpen] = useState(false);
  const contentStyle = useSheetContentStyle(14);

  // Payments stay hidden from the store reviewer account.
  const showPayments = !(isSuperAdmin && countryCode === "UZ");

  const handleLogout = useCallback(() => {
    alertService.open({
      type: "warning",
      title: "Chiqish",
      description: "Rostdan ham tizimdan chiqmoqchimisiz?",
      okText: "Chiqish",
      onOk: {
        // The login screen's code, so the swap itself is short.
        work: async () => authScreens.Login(),
        done: () => void logout(),
      },
    });
  }, [logout]);

  const closeContact = useCallback(() => setIsContactOpen(false), []);

  const handleLinkToAdmin = useCallback(async () => {
    await Linking.openURL(TELEGRAM_URL);
    closeContact();
  }, [closeContact]);

  const handleCallSupport = useCallback(async () => {
    await Linking.openURL(`tel:${SUPPORT_PHONE_NUMBER}`);
    closeContact();
  }, [closeContact]);

  const handleThemeToggle = useCallback(
    (enabled: boolean) => setThemeMode(enabled ? "dark" : "light"),
    [setThemeMode],
  );

  const displayName = user?.fullName || user?.userName || "Foydalanuvchi";
  const planEnd = useMemo(() => (plan ? formatDate(plan.endAt) : ""), [plan]);

  return (
    <CollapsibleScreen
      title="Profil"
      compactTitle={displayName}
      compactDetail={
        plan
          ? `${plan.plan.tier} obuna`
          : user?.userName
            ? `@${user.userName}`
            : undefined
      }
      compactLeading={<Avatar name={displayName} size={36} />}
      right={
        <GlassButton
          icon="chat"
          iconSize={20}
          accessibilityLabel="Chat"
          onPress={() => navigation.navigate(isAdmin ? "AdminChats" : "Chat")}
        />
      }
      hero={
        <View style={styles.hero}>
          <Ball tone="blue" size={s(16)} style={styles.ballA} />
          <Ball tone="violet" size={s(20)} style={styles.ballB} />
          <Ball tone="amber" size={s(12)} style={styles.ballC} />
          <Appear kind="pop">
            <Avatar name={displayName} size={98} />
          </Appear>
          <Appear delay={100} style={styles.names}>
            <AppText size={23} weight="bold" color="white" numberOfLines={1}>
              {displayName}
            </AppText>
            {user?.userName ? (
              <AppText
                size={14.5}
                weight="semibold"
                color="white"
                style={styles.handle}
              >
                {`@${user.userName}`}
              </AppText>
            ) : null}
          </Appear>
        </View>
      }
    >
      <HeroScrollView contentContainerStyle={contentStyle}>
        {plan ? (
          <Appear index={0}>
            <GradientSurface
              colors={palette.tones.amber.gradient}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              radius={s(24)}
              shadow="0px 12px 22px 0px rgba(247, 157, 34, 0.28)"
              inset={gloss(0.6)}
              contentStyle={styles.plan}
            >
              <Art name="crown" size={112} style={styles.crown} />
              <AppText size={20} weight="bold" color="#4A2C00">
                {`${plan.plan.tier} obuna`}
              </AppText>
              {planEnd ? (
                <AppText size={14.5} weight="semibold" color="#5A3600">
                  {`${planEnd} gacha faol`}
                </AppText>
              ) : null}
            </GradientSurface>
          </Appear>
        ) : null}

        <Appear index={1}>
          <Card style={styles.menu}>
            <MenuRow
              icon="user"
              tone="blue"
              title="Shaxsiy ma’lumotlar"
              onPress={() => navigation.navigate("PersonalInfo")}
            />
            {showPayments ? (
              <MenuRow
                divider
                icon="card"
                tone="green"
                title="Kurs to‘lovlari"
                onPress={() => navigation.navigate("PaymentOrders")}
              />
            ) : null}
            <MenuRow
              divider
              icon="mail"
              tone="amber"
              title="Aloqa"
              onPress={() => setIsContactOpen(true)}
            />
            <MenuRow
              divider
              icon="moon"
              tone="violet"
              title="Tungi rejim"
              right={
                <Toggle
                  value={isDark}
                  onValueChange={handleThemeToggle}
                  accessibilityLabel="Tungi rejim"
                />
              }
            />
          </Card>
        </Appear>

        <Appear index={2}>
          <TextButton
            title="Tizimdan chiqish"
            icon="logout"
            color={palette.danger}
            iconColor={palette.danger}
            onPress={handleLogout}
            style={styles.logout}
          />
        </Appear>
      </HeroScrollView>

      <Dialog
        visible={isContactOpen}
        onRequestClose={closeContact}
        art="chat"
        title="Aloqa"
        description="Savollaringiz bo‘lsa, bizga yozing yoki qo‘ng‘iroq qiling."
      >
        <Button
          title="Telegramda yozish"
          icon="send"
          onPress={() => void handleLinkToAdmin()}
        />
        <Button
          title={SUPPORT_PHONE_DISPLAY}
          variant="secondary"
          icon="phone"
          onPress={() => void handleCallSupport()}
        />
        <TextButton
          title="Yopish"
          onPress={closeContact}
          style={styles.close}
        />
      </Dialog>
    </CollapsibleScreen>
  );
}

const styles = StyleSheet.create({
  hero: { height: s(172), alignItems: "center", paddingTop: s(6) },
  names: { alignItems: "center", marginTop: s(16), paddingHorizontal: s(24) },
  handle: { opacity: 0.9 },
  ballA: { position: "absolute", left: s(56), top: s(50) },
  ballB: { position: "absolute", right: s(52), top: s(32) },
  ballC: { position: "absolute", right: s(82), top: s(122) },
  plan: {
    height: s(92),
    overflow: "hidden",
    paddingLeft: s(18),
    justifyContent: "center",
    gap: s(2),
  },
  crown: { position: "absolute", right: s(8), top: -s(8) },
  menu: { paddingVertical: s(2), paddingHorizontal: 0, overflow: "hidden" },
  logout: { alignSelf: "center", paddingVertical: s(14) },
  close: { alignSelf: "center" },
});

export default memo(ProfileScreen);
