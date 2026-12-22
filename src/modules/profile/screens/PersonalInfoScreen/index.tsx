import { useMutation } from "@tanstack/react-query";
import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { alertService } from "@/src/components/alert/alertService";
import {
  CollapsibleScreen,
  HeroScrollView,
  useSheetContentStyle,
} from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Button from "@/src/components/ui/Button";
import { useAuth } from "@/src/context/AuthContext";
import { s } from "@/src/theme";
import Avatar from "@/src/components/ui/Avatar";
import InfoCard from "@/src/components/ui/InfoCard";
import { accountService } from "../../services/accountService";

const NO_DATA = "Ma'lumot yo'q";

function UserDetailScreen() {
  const { user, plan, logout } = useAuth();
  const contentStyle = useSheetContentStyle(13);
  const mutation = useMutation({
    mutationFn: async () => {
      await accountService.deleteMyAccount();
    },
  });

  const deleteAccount = () => {
    mutation.mutate(undefined, {
      onSuccess: () => {
        logout();
      },
      onError: () => {
        alertService.open({
          type: "error",
          title: "Xatolik",
          description:
            "Hisobni o'chirishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.",
        });
      },
    });
  };

  const confirmDelete = () => {
    alertService.open({
      type: "warning",
      title: "Hisobni o‘chirish",
      description:
        "Hisobingiz butunlay o‘chiriladi. Bu amalni ortga qaytarib bo‘lmaydi!",
      okText: "O‘chirish",
      onOk: deleteAccount,
    });
  };

  const fullName = user?.fullName || "Foydalanuvchi";

  return (
    <CollapsibleScreen
      title="Shaxsiy ma’lumotlar"
      compactTitle={fullName}
      compactDetail={plan ? `${plan.plan.tier} obuna` : "Shaxsiy ma’lumotlar"}
      compactLeading={<Avatar name={fullName} size={36} />}
      hero={
        <View style={styles.hero}>
          <Appear kind="pop">
            <Avatar name={fullName} size={88} />
          </Appear>
          <Appear delay={100}>
            <AppText
              size={22}
              weight="bold"
              color="white"
              numberOfLines={1}
              style={styles.name}
            >
              {fullName}
            </AppText>
          </Appear>
        </View>
      }
    >
      <HeroScrollView contentContainerStyle={contentStyle}>
        <Appear index={0}>
          <InfoCard
            art="user"
            title="Asosiy ma’lumotlar"
            items={[
              {
                icon: "user",
                label: "To‘liq ism",
                value: user?.fullName || NO_DATA,
              },
              {
                icon: "mail",
                label: "Foydalanuvchi nomi",
                value: user?.userName || NO_DATA,
              },
            ]}
          />
        </Appear>
        <Appear index={1}>
          <InfoCard
            art="phone"
            title="Aloqa ma’lumotlari"
            items={[
              {
                icon: "phone",
                label: "Telefon raqam",
                value: user?.phoneNumber || NO_DATA,
              },
              { icon: "pin", label: "Hudud", value: user?.state || NO_DATA },
            ]}
          />
        </Appear>
        <Appear index={2}>
          <InfoCard
            art="shield"
            title="Hisob ma’lumotlari"
            items={[
              { icon: "check", label: "Holati", value: user?.state || "Faol" },
            ]}
          />
        </Appear>
        <Appear index={3}>
          <Button
            title="Hisobni o‘chirish"
            variant="danger"
            icon="close"
            loading={mutation.isPending}
            disabled={mutation.isPending}
            onPress={confirmDelete}
            style={styles.delete}
          />
        </Appear>
      </HeroScrollView>
    </CollapsibleScreen>
  );
}

const styles = StyleSheet.create({
  hero: { height: s(140), alignItems: "center", paddingTop: s(4) },
  name: { marginTop: s(14) },
  delete: { marginTop: s(6) },
});

export default memo(UserDetailScreen);
