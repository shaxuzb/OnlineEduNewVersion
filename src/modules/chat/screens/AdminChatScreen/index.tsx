import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { Screen } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import GlassButton from "@/src/components/ui/GlassButton";
import ChatRoom from "../../components/ChatRoom";
import type { RootStackParamList } from "@/src/navigation/rootTypes";

type Props = NativeStackScreenProps<RootStackParamList, "AdminChat">;

/** An admin's side of one student's conversation. */
export default function AdminChatScreen({ navigation, route }: Props) {
  const { userId, userName } = route.params;
  const openUser = () => navigation.navigate("AdminUser", { userId, userName });

  return (
    <Screen
      center={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${userName}: foydalanuvchi ma’lumotlari`}
          hitSlop={8}
          onPress={openUser}
          style={({ pressed }) => [styles.name, pressed && styles.pressed]}
        >
          <AppText
            size={18}
            weight="bold"
            color="white"
            align="center"
            numberOfLines={1}
          >
            {userName}
          </AppText>
          <AppText size={13} weight="semibold" color="white" align="center">
            Ma’lumotlarini ko‘rish
          </AppText>
        </Pressable>
      }
      right={
        <GlassButton
          icon="user"
          accessibilityLabel="Foydalanuvchi ma’lumotlari"
          onPress={openUser}
        />
      }
    >
      <ChatRoom userId={userId} viewer="Admin" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { alignSelf: "stretch" },
  pressed: { opacity: 0.7 },
});
