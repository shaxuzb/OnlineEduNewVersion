import { describe, expect, it } from "@jest/globals";
import { numberWords, spokenText, wordEnds } from "./uzbekSpeech";

describe("numberWords", () => {
  it.each([
    [0, "nol"],
    [14, "o‘n to‘rt"],
    [180, "bir yuz sakson"],
    [1250, "bir ming ikki yuz ellik"],
    [3000005, "uch million besh"],
  ])("says %d", (value, words) => expect(numberWords(value)).toBe(words));
});

describe("spokenText", () => {
  it.each([
    ["24 : 8 = 3. To‘g‘ri!", "yigirma to‘rt bo‘luv sakkiz teng uch. To‘g‘ri!"],
    ["Eslang: 3 · 4 + 2", "Eslang: uch karra to‘rt qo‘shuv ikki"],
    ["32 − 9 va x = −3", "o‘ttiz ikki ayiruv to‘qqiz va iks teng minus uch"],
    ["4,8 ga teng", "to‘rt butun o‘ndan sakkiz ga teng"],
    ["2/3 va 20%", "uchdan ikki va yigirma foiz"],
    ["1-yurish, 2-yurish", "birinchi yurish, ikkinchi yurish"],
    ["3x bu 3 · x", "uch iks bu uch karra iks"],
    ["Siz B) javobni", "Siz be javobni"],
    ["√34 va x₁²", "ildiz ostida o‘ttiz to‘rt va iks bir kvadrat"],
    [
      "8¹² va 2⁻⁴",
      "sakkiz ning o‘n ikkinchi darajasi va ikki ning minus to‘rtinchi darajasi",
    ],
    ["3ⁿ", "uch ning en-darajasi"],
    ["ABC da u 90° li", "a be se da u to‘qson gradus li"],
    ["Avval bo‘lish, keyin qo‘shish.", "Avval bo‘lish, keyin qo‘shish."],
  ])("reads %s", (text, spoken) => expect(spokenText(text)).toBe(spoken));
});

it("gives a long number more time than a short word", () => {
  const [number, word, last] = wordEnds("180 bu yarim");
  expect(number).toBeGreaterThan(word - number);
  expect(last).toBe(1);
});
