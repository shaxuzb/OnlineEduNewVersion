import React, { memo } from "react";
import EmptyState from "./EmptyState";

type ErrorDataProps = { refetch: () => void };

const ErrorData = ({ refetch }: ErrorDataProps) => (
  <EmptyState
    art="shield"
    title="Xatolik yuz berdi"
    description="Ma’lumotlarni yuklashda muammo chiqdi. Iltimos, qayta urinib ko‘ring."
    action={{ title: "Qayta yuklash", icon: "refresh", onPress: refetch }}
  />
);

export default memo(ErrorData);
