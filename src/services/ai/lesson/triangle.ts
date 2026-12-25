import { numberChoices } from "./choices";
import type { BuiltLesson } from "./types";

/** Narrower corners leave no room for their label. */
const MIN_ANGLE = 20;

/** Two corners of a triangle are known; null when it cannot be drawn. */
export const triangleLesson = (
  first: number,
  second: number,
): BuiltLesson | null => {
  const known = first + second;
  const value = 180 - known;
  if (
    ![first, second, value].every(
      (angle) => Number.isInteger(angle) && angle >= MIN_ANGLE,
    )
  ) {
    return null;
  }
  const corner = (id: string, label: string) => ({
    id,
    label,
    isRight: true,
    reply: "",
  });

  return {
    board: { kind: "triangle", first, second },
    value,
    win: `Topdingiz, ${value}°! Uchburchak burchaklari yig‘indisi doim 180°.`,
    steps: [
      {
        kind: "collect",
        prompt: "Uchala burchakni bosing",
        hint: "Doskadagi rangli burchakni yoki pastdagi tugmani bosing.",
        options: [
          corner("a", `A = ${first}°`),
          corner("b", `B = ${second}°`),
          corner("c", "C = ?"),
        ],
        replies: [
          "Burchak chiziqqa tushdi. Yana ikkitasi qoldi.",
          "Yonma-yon turdi. Oxirgisini ham bosing.",
          "Qarang, uchalasi tekis chiziqqa aniq sig‘di! Bu necha gradus?",
        ],
      },
      {
        kind: "pick",
        prompt: "Bu necha gradus?",
        hint: "To‘g‘ri burchak 90°. Tekis chiziqda ikkita to‘g‘ri burchak bor.",
        options: numberChoices({
          right: 180,
          wrong: [90, 360],
          unit: "°",
          onRight:
            "To‘g‘ri, 180°! Endi yuqoridagi C uchini barmog‘ingiz bilan suring.",
          onWrong: (angle) =>
            angle === 90
              ? "90° bu to‘g‘ri burchak, chiziqning yarmi xolos."
              : "360° bu to‘liq aylana. Bizda uning yarmi.",
        }),
      },
      {
        kind: "explore",
        prompt: "C uchini suring",
        hint: "",
        options: [
          {
            id: "next",
            label: "Davom etish",
            isRight: true,
            reply:
              "Uchburchak qanday bo‘lmasin, yig‘indi 180°. Endi misolimizga qaytamiz.",
          },
        ],
      },
      {
        kind: "pick",
        prompt: `${first}° + ${second}° + ? = 180°`,
        hint: `Avval ma’lumlarini qo‘shing: ${first} + ${second} = ${known}. Keyin 180 dan ayiring.`,
        options: numberChoices({
          right: value,
          wrong: [known, value + 10],
          unit: "°",
          onRight: "",
          onWrong: (angle) =>
            angle === known
              ? `${known}° bu ${first}° + ${second}°. Uni 180° dan ayirish esdan chiqqan.`
              : `Tekshiring: ${first} + ${second} + ${angle} = ${known + angle}, 180 emas.`,
        }),
      },
    ],
  };
};
