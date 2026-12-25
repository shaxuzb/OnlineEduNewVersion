import { SUPERSCRIPTS } from "../lesson/tutorText";

/**
 * Text of the lesson the way it is read aloud. The voice model reads digits
 * and signs in its own way, so they are written out in Uzbek words here.
 */

const UNITS = [
  "",
  "bir",
  "ikki",
  "uch",
  "to‘rt",
  "besh",
  "olti",
  "yetti",
  "sakkiz",
  "to‘qqiz",
];
const TENS = [
  "",
  "o‘n",
  "yigirma",
  "o‘ttiz",
  "qirq",
  "ellik",
  "oltmish",
  "yetmish",
  "sakson",
  "to‘qson",
];
const GROUPS = ["", "ming", "million", "milliard"];
const FRACTIONS = ["", "o‘ndan", "yuzdan", "mingdan"];

const LETTERS: Record<string, string> = {
  a: "a",
  b: "be",
  c: "se",
  d: "de",
  e: "e",
  f: "ef",
  h: "ha",
  k: "ka",
  l: "el",
  m: "em",
  n: "en",
  p: "pe",
  q: "qu",
  r: "er",
  s: "es",
  t: "te",
  v: "ve",
  x: "iks",
  y: "igrek",
  z: "zet",
};

const SIGNS: [RegExp, string][] = [
  [/≠/g, " teng emas "],
  [/≤/g, " kichik yoki teng "],
  [/≥/g, " katta yoki teng "],
  [/=/g, " teng "],
  [/</g, " kichik "],
  [/>/g, " katta "],
  [/±/g, " plyus minus "],
  [/\+/g, " qo‘shuv "],
  [/[·×*]/g, " karra "],
  // A colon after a word is punctuation; between spaces it divides.
  [/\s:\s/g, " bo‘luv "],
  [/√/g, " ildiz ostida "],
  [/²/g, " kvadrat "],
  [/³/g, " kub "],
  [/°/g, " gradus "],
  [/%/g, " foiz "],
  [/π/g, " pi "],
  [/∠/g, " burchak "],
];

/** 124 → "bir yuz yigirma to‘rt". */
export const numberWords = (value: number): string => {
  if (value === 0) return "nol";
  const words: string[] = [];
  for (
    let group = 0, rest = value;
    rest > 0 && group < GROUPS.length;
    group++
  ) {
    const part = rest % 1000;
    rest = Math.floor(rest / 1000);
    if (!part) continue;
    words.unshift(
      ...[
        part >= 100 ? `${UNITS[Math.floor(part / 100)]} yuz` : "",
        TENS[Math.floor(part / 10) % 10],
        UNITS[part % 10],
        GROUPS[group],
      ].filter(Boolean),
    );
  }
  return words.join(" ");
};

const digits = (text: string) =>
  text.length > 12 ? text : numberWords(Number(text));

const decimal = (whole: string, part: string) =>
  FRACTIONS[part.length]
    ? `${digits(whole)} butun ${FRACTIONS[part.length]} ${digits(part)}`
    : `${digits(whole)} butun ${digits(part)}`;

const ordinal = (text: string) => {
  const words = digits(text);
  return `${words}${/[aiou]$/.test(words) ? "nchi" : "inchi"}`;
};

const plainPower = (power: string) =>
  [...power]
    .map((sign) =>
      sign === "⁻" ? "minus " : sign === "ⁿ" ? "n" : SUPERSCRIPTS.indexOf(sign),
    )
    .join("");

export const spokenText = (text: string): string => {
  let spoken = text
    // Squares and cubes have words of their own.
    .replace(/[⁰¹²³⁴-⁹⁻ⁿ]+/g, (power) =>
      power === "²" || power === "³"
        ? power
        : ` ning ${plainPower(power)}-darajasi `,
    )
    .replace(/[₀-₉]/g, (digit) => ` ${digit.charCodeAt(0) - 0x2080} `)
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/(\d+)-(?=[a-z])/gi, (_, value) => `${ordinal(value)} `)
    .replace(/(\d+)[.,](\d+)/g, (_, whole, part) => decimal(whole, part))
    .replace(
      /(\d+)\/(\d+)/g,
      (_, top, bottom) => `${digits(bottom)}dan ${digits(top)}`,
    )
    // A minus with nothing to take from: "x = −3".
    .replace(/(^|[(=+·:<>,]\s*)[-−–](?=\s?[\da-z√(])/gi, "$1 minus ")
    .replace(/\s[-−–]\s|[−–]|(\d)-(?=\d)/g, "$1 ayiruv ");
  for (const [sign, word] of SIGNS) spoken = spoken.replace(sign, word);
  return (
    spoken
      .replace(/\d+/g, (value) => ` ${digits(value)} `)
      // Names of points: "ABC". A variable or an answer: "x", "B)".
      .replace(/(?<![\p{L}‘’])[A-Z]{2,4}(?![\p{L}‘’])/gu, (name) =>
        name.split("").join(" "),
      )
      .replace(/(?<![\p{L}‘’])([a-z])(?![\p{L}‘’])/giu, (letter) =>
        letter === "u" || letter === "U"
          ? letter
          : (LETTERS[letter.toLowerCase()] ?? letter),
      )
      .replace(/[()[\]{}|]/g, " ")
      .replace(/\s+([.,!?:;])/g, "$1")
      .replace(/\s+/g, " ")
      .trim()
  );
};

/** When each word of the text ends, as shares of the whole recording. */
export const wordEnds = (text: string): number[] => {
  let total = 0;
  const ends = text.split(" ").map((word) => {
    const pause = /[.!?:]$/.test(word) ? 6 : /,$/.test(word) ? 3 : 1;
    total += spokenText(word).length + pause;
    return total;
  });
  return ends.map((end) => end / total);
};
