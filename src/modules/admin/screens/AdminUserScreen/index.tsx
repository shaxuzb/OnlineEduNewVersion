import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, View } from "react-native";
import { alertService } from "@/src/components/alert/alertService";
import ErrorData from "@/src/components/feedback/ErrorData";
import {
  CollapsibleScreen,
  HeroFill,
  HeroScrollView,
  useSheetContentStyle,
} from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { useCurrentUserId } from "@/src/hooks/useQuiz";
import Avatar from "@/src/components/ui/Avatar";
import InfoCard, { InfoItem } from "@/src/components/ui/InfoCard";
import { formatDay } from "@/src/modules/purchases";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import { s } from "@/src/theme";
import { formatDateTime } from "@/src/utils";
import SubscriptionCard from "../../components/SubscriptionCard";
import {
  useAdminSubscriptions,
  useAdminUser,
  useResetDevice,
  useSetUserActive,
} from "../../hooks/useAdminUser";
import type { AdminUserDetail } from "../../types";
import { splitSubscriptions } from "../../utils/adminFormat";

type Props = NativeStackScreenProps<RootStackParamList, "AdminUser">;

const NO_DATA = "Ma’lumot yo‘q";

const getInfo = (user: AdminUserDetail): InfoItem[] => {
  const items: InfoItem[] = [
    {
      icon: "phone",
      label: "Telefon raqam",
      value: user.phoneNumber || NO_DATA,
    },
    { icon: "user", label: "Login", value: user.userName || NO_DATA },
  ];
  if (user.email) {
    items.push({ icon: "mail", label: "Email", value: user.email });
  }
  if (user.region) {
    items.push({ icon: "pin", label: "Hudud", value: user.region });
  }
  if (user.birthDate) {
    items.push({
      icon: "calendar",
      label: "Tug‘ilgan sana",
      value: formatDay(user.birthDate) || NO_DATA,
    });
  }
  items.push(
    {
      icon: "calendar",
      label: "Ro‘yxatdan o‘tgan",
      value: formatDay(user.createdDate) || NO_DATA,
    },
    {
      icon: "clock",
      label: "So‘nggi kirish",
      value: formatDateTime(user.lastAccessTime ?? "") || NO_DATA,
    },
    { icon: "check", label: "Holati", value: user.state || NO_DATA },
  );
  return items;
};

/** A student's account for the admin: details, plan, device and access. */
export default function AdminUserScreen({ navigation, route }: Props) {
  const { userId, userName } = route.params;
  const contentStyle = useSheetContentStyle(13);
  const ownId = useCurrentUserId();
  const user = useAdminUser(userId);
  const subscriptions = useAdminSubscriptions(userId);
  const resetDevice = useResetDevice(userId);
  const setActive = useSetUserActive(userId);

  const fullName =
    [user.data?.firstName, user.data?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() || userName;
  const isActive = user.data?.stateId === 1;
  const { current, history } = splitSubscriptions(subscriptions.data ?? []);

  const confirmReset = () =>
    alertService.open({
      type: "warning",
      art: "phone",
      title: "Qurilmani tiklash",
      description: `${fullName} hisobi eski qurilmadan uziladi va yangi qurilmadan kira oladi.`,
      okText: "Tiklash",
      onOk: { work: () => resetDevice.mutateAsync() },
    });

  const confirmActive = () =>
    alertService.open({
      type: "warning",
      art: "lock",
      title: isActive ? "Bloklash" : "Faollashtirish",
      description: isActive
        ? `${fullName} ilovaga kira olmaydi. Keyin qayta faollashtirish mumkin.`
        : `${fullName} yana ilovaga kira oladi.`,
      okText: isActive ? "Bloklash" : "Faollashtirish",
      okVariant: isActive ? "danger" : "success",
      onOk: { work: () => setActive.mutateAsync(!isActive) },
    });

  return (
    <CollapsibleScreen
      title="Foydalanuvchi"
      compactTitle={fullName}
      compactDetail={
        current
          ? `${current.tier} obuna`
          : subscriptions.data
            ? "Faol tarif yo‘q"
            : undefined
      }
      compactLeading={<Avatar name={fullName} size={36} />}
      hero={
        <View style={styles.hero}>
          <Avatar name={fullName} size={76} />
          <AppText
            size={21}
            weight="bold"
            color="white"
            numberOfLines={1}
            style={styles.name}
          >
            {fullName}
          </AppText>
        </View>
      }
    >
      {user.isLoading ? (
        <HeroFill>
          <ListSkeleton rows={3} rowHeight={150} />
        </HeroFill>
      ) : !user.data ? (
        <HeroFill>
          <ErrorData refetch={user.refetch} />
        </HeroFill>
      ) : (
        <HeroScrollView contentContainerStyle={contentStyle}>
          <AppText
            accessibilityRole="header"
            size={18}
            weight="bold"
            color="heading"
          >
            Tarif
          </AppText>
          {current ? (
            <SubscriptionCard item={current} />
          ) : (
            <Card>
              <AppText color="muted" align="center">
                {subscriptions.isLoading
                  ? "Yuklanmoqda…"
                  : subscriptions.isError
                    ? "Tarif ma’lumoti yuklanmadi"
                    : "Faol tarif yo‘q"}
              </AppText>
            </Card>
          )}
          {subscriptions.isError ? (
            <Button
              title="Qayta yuklash"
              variant="secondary"
              icon="refresh"
              onPress={() => void subscriptions.refetch()}
            />
          ) : (
            <Button
              title={current ? "Tarifni almashtirish" : "Tarif berish"}
              variant="premium"
              icon="crown"
              disabled={subscriptions.isLoading}
              onPress={() =>
                navigation.navigate("AdminGrantPlan", {
                  userId,
                  userName: fullName,
                })
              }
            />
          )}

          <InfoCard
            art="user"
            title="Ma’lumotlari"
            items={getInfo(user.data)}
          />

          <Button
            title="Qurilmani tiklash"
            variant="secondary"
            icon="phone"
            loading={resetDevice.isPending}
            onPress={confirmReset}
          />
          {/* An admin must not lock themselves out. */}
          {Number(ownId) === userId ? null : (
            <Button
              title={isActive ? "Bloklash" : "Faollashtirish"}
              variant={isActive ? "danger" : "success"}
              icon={isActive ? "lock" : "check"}
              loading={setActive.isPending}
              onPress={confirmActive}
            />
          )}

          {history.length > 0 ? (
            <>
              <AppText
                accessibilityRole="header"
                size={18}
                weight="bold"
                color="heading"
                style={styles.history}
              >
                Oldingi tariflar
              </AppText>
              {history.map((item) => (
                <SubscriptionCard key={item.id} item={item} />
              ))}
            </>
          ) : null}
        </HeroScrollView>
      )}
    </CollapsibleScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: s(8), paddingBottom: s(6) },
  name: { marginTop: s(14), paddingHorizontal: s(24) },
  history: { marginTop: s(8) },
});
