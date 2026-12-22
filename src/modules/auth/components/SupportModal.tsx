import React from "react";
import { Linking } from "react-native";
import Dialog from "@/src/components/dialog/Dialog";
import Button from "@/src/components/ui/Button";
import TextButton from "@/src/components/ui/TextButton";

interface SupportModalProps {
  visible: boolean;
  onClose: () => void;
}

/** The account is signed in on another device: only the admin can help. */
export default function SupportModal({ visible, onClose }: SupportModalProps) {
  const handleLinkToAdmin = async () => {
    await Linking.openURL("https://t.me/richdev_1");
  };

  return (
    <Dialog
      visible={visible}
      onRequestClose={onClose}
      art="phone"
      title="Boshqa qurilmadan tizimga kirilgan"
      description="Iltimos, admin bilan bog‘laning"
    >
      <Button
        title="Adminga bog‘lanish"
        icon="send"
        onPress={() => void handleLinkToAdmin()}
      />
      <TextButton
        title="Yopish"
        onPress={onClose}
        style={{ alignSelf: "center" }}
      />
    </Dialog>
  );
}
