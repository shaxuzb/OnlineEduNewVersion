import { AlertAction, alertService } from "@/src/components/alert/alertService";

/** Asks before the user leaves a running test. */
export const confirmLeaveTest = (onLeave: () => void) =>
  alertService.open({
    type: "warning",
    title: "Testni tark etish",
    description:
      "Haqiqatan ham testni tark etmoqchimisiz? Belgilangan javoblar saqlanmaydi.",
    cancelText: "Qolish",
    okText: "Chiqish",
    okVariant: "danger",
    onOk: onLeave,
  });

/** The server takes no result without at least one answer. */
export const alertNothingAnswered = (isTimeUp = false) =>
  alertService.open({
    art: isTimeUp ? "clock" : "target",
    title: isTimeUp ? "Vaqt tugadi" : "Hali javob belgilanmagan",
    description: isTimeUp
      ? "Birorta savolga javob berilmagani uchun natija saqlanmaydi."
      : "Testni yakunlash uchun kamida bitta savolga javob bering.",
    showCancel: false,
    okText: "Tushunarli",
  });

/** Shows how many questions are answered and asks before submitting. */
export const confirmFinishTest = (
  totalQuestions: number,
  answeredQuestions: number,
  onConfirm: AlertAction,
) => {
  const unanswered = Math.max(totalQuestions - answeredQuestions, 0);
  alertService.open({
    art: "target",
    title: "Testni yakunlaysizmi?",
    description: `${totalQuestions} ta savoldan ${answeredQuestions} tasiga javob berdingiz.${
      unanswered > 0 ? `\n${unanswered} ta savol javobsiz qoldi.` : ""
    }`,
    cancelText: "Davom etish",
    okText: "Yakunlash",
    onOk: onConfirm,
  });
};

export const alertSubmitFailed = (onRetry: AlertAction, message?: string) =>
  alertService.open({
    type: "error",
    title: "Natija yuborilmadi",
    description: `${
      message ?? "Internet aloqasini tekshirib, qayta urinib ko‘ring."
    }\nBelgilagan javoblaringiz saqlanib turibdi.`,
    cancelText: "Yopish",
    okText: "Qayta urinish",
    onOk: onRetry,
  });

export const alertUserMissing = () =>
  alertService.open({
    type: "error",
    description: "Foydalanuvchi ma’lumotlari topilmadi. Qayta kirib ko‘ring.",
    showCancel: false,
  });
