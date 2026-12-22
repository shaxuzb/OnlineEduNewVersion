import React, { memo } from "react";
import type { IllustrationName } from "@/src/theme";
import EmptyState from "./EmptyState";

type EmptyDataProps = {
  art?: IllustrationName;
  title?: string;
  description?: string;
};

const EmptyData = ({
  art = "folder",
  title = "Ma’lumot topilmadi",
  description = "Hozircha ko‘rsatish uchun hech qanday ma’lumot mavjud emas",
}: EmptyDataProps) => (
  <EmptyState art={art} title={title} description={description} />
);

export default memo(EmptyData);
