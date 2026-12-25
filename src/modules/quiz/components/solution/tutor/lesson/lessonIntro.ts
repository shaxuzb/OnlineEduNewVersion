/** The first line of the lesson, about the student's own answer. */
export const lessonIntro = (mine: string | null, isCorrect: boolean) => {
  if (!mine) return "Bu savol javobsiz qolgan. Keling, birga yechamiz.";
  if (isCorrect) {
    return "Javobingiz to‘g‘ri! Yechimini qadam-baqadam mustahkamlaymiz.";
  }
  // A typed answer may be a formula, which cannot be said in a sentence.
  return /^[A-F]$/i.test(mine)
    ? `Siz ${mine.toUpperCase()}) javobni belgilagansiz. Keling, to‘g‘ri yo‘lni o‘zingiz toping.`
    : "Javobingiz to‘g‘ri chiqmagan. Keling, to‘g‘ri yo‘lni o‘zingiz toping.";
};
