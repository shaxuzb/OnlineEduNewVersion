/** "Bugun", "Kecha" or the date. Reads the clock on every call, so it stays right past midnight. */
export const formatDayLabel = (date: Date, now = new Date()): string => {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const day = date.toDateString();
  if (day === now.toDateString()) return "Bugun";
  if (day === yesterday.toDateString()) return "Kecha";
  return date.toLocaleDateString("uz-UZ", { day: "numeric", month: "long" });
};
