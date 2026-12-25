import { numberChoices } from "./choices";
import type { BuiltLesson } from "./types";

/** What the scales can hold: boxes on the left, balls on the right. */
const MAX_BOXES = 4;
const MAX_BALLS = 20;
const MAX_LOOSE = 6;

/** ax + b = c on a pair of scales, or null when it does not fit on them. */
export const equationLesson = (
  a: number,
  b: number,
  c: number,
): BuiltLesson | null => {
  const rest = c - b;
  const x = rest / a;
  if (
    ![a, b, c, x].every((value) => Number.isInteger(value) && value > 0) ||
    a < 2 ||
    a > MAX_BOXES ||
    b > MAX_LOOSE ||
    c > MAX_BALLS
  ) {
    return null;
  }
  const isWhole = c % a === 0;

  return {
    board: { kind: "balance", a, b, c },
    value: x,
    win: `${c} = ${c}, tarozi teng! Demak, x = ${x} to‘g‘ri javob.`,
    steps: [
      {
        kind: "pick",
        prompt: "Avval nima qilamiz?",
        hint: `x yonidagi ortiqcha ${b} ni yo‘qotamiz, lekin tarozi og‘masin.`,
        note: `${c} − ${b} = ${rest}`,
        options: [
          {
            id: "left",
            label: `Faqat chapdan ${b} ni olamiz`,
            isRight: false,
            isTrap: true,
            reply:
              "O‘ng tomon og‘irroq bo‘lib qoldi. Endi bu tenglik emas! Bir tomonda nima qilsak, ikkinchisida ham shuni qilamiz.",
          },
          {
            id: "both",
            label: `Ikkala tomondan ${b} ni olamiz`,
            isRight: true,
            reply: `Tarozi joyida! ${a} ta x endi ${rest} ga teng. Keyingi yurish?`,
          },
          {
            id: "divide",
            label: `Ikkala tomonni ${a} ga bo‘lamiz`,
            isRight: false,
            reply: isWhole
              ? `Bo‘ladi-yu, ${b} ni ham ${a} ga bo‘lish kerak bo‘ladi. Avval ${b} dan qutulsak osonroq.`
              : `Bo‘ladi-yu, ${c} : ${a} kasr chiqadi. Avval ${b} dan qutulsak osonroq.`,
          },
        ],
      },
      {
        kind: "pick",
        prompt: "x ni qanday topamiz?",
        hint: `${a}x bu ${a} ta bir xil quti. Bittasini bilish uchun teng bo‘lamiz.`,
        options: [
          {
            id: "divide",
            label: `Ikkala tomonni ${a} ga bo‘lamiz`,
            isRight: true,
            reply: `${rest} tani ${a} ta qutiga teng taqsimladik. Bitta x nechta?`,
          },
          {
            id: "minus",
            label: `Ikkala tomondan ${a} ni ayiramiz`,
            isRight: false,
            reply: `${a}x bu ${a} + x emas, ${a} · x. Ko‘paytirishni bo‘lish qaytaradi.`,
          },
        ],
      },
      {
        kind: "pick",
        prompt: `${rest} : ${a} = ?`,
        hint: "O‘ngdagi bitta to‘pdagi sharlarni sanang.",
        note: `${rest} : ${a} = ${x}`,
        options: numberChoices({
          right: x,
          wrong: [x - 1, x + 2],
          onRight: `x = ${x}! Ishonch uchun o‘rniga qo‘yib tekshiramiz.`,
          onWrong: () => `O‘ngda ${a} ta teng to‘p bor. Bittasida nechta shar?`,
        }),
      },
      {
        kind: "pick",
        prompt: `${a} · ${x} + ${b} = ?`,
        hint: `Avval ${a} · ${x}, keyin ${b} ni qo‘shing.`,
        note: `${a} · ${x} + ${b} = ${c}`,
        options: numberChoices({
          right: c,
          wrong: [a * (x + b), a + x + b],
          onRight: "",
          onWrong: (value) =>
            value === a * (x + b)
              ? "Avval ko‘paytirish, keyin qo‘shish."
              : `Bu yerda ${a} va ${x} ko‘paytiriladi, keyin ${b} qo‘shiladi.`,
        }),
      },
    ],
  };
};
