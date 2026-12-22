import type { IllustrationName } from "./illustrations";
import type { AccentKey } from "./palette";

export type SubjectArt = "algebra" | "geometriya" | "sertifikat" | "majburiy";

export type SubjectLook = {
  accent: AccentKey;
  art: SubjectArt;
  badge: IllustrationName;
  tagline: string;
  /** The tagline broken for the narrow course card. */
  cardTagline: string;
};

const LOOKS: Record<SubjectArt, SubjectLook> = {
  algebra: {
    accent: "blue",
    art: "algebra",
    badge: "badgeAlgebra",
    tagline: "Formulalar olamiga qadam qo‘ying",
    cardTagline: "Formulalar olamiga\nqadam qo‘ying",
  },
  geometriya: {
    accent: "violet",
    art: "geometriya",
    badge: "badgeGeometriya",
    tagline: "Shakllar va fazoni kashf eting",
    cardTagline: "Shakllar va fazoni\nkashf eting",
  },
  sertifikat: {
    accent: "green",
    art: "sertifikat",
    badge: "badgeSertifikat",
    tagline: "Yuqori natija sari ishonchli yo‘l",
    cardTagline: "Yuqori natija sari\nishonchli yo‘l",
  },
  majburiy: {
    accent: "amber",
    art: "majburiy",
    badge: "badgeMajburiy",
    tagline: "DTM uchun mustahkam poydevor",
    cardTagline: "DTM uchun mustahkam\npoydevor",
  },
};

const ORDER: readonly SubjectArt[] = [
  "algebra",
  "geometriya",
  "sertifikat",
  "majburiy",
];

/**
 * Look of a subject, from its API code or its name. A subject the app does not
 * know yet still gets one, chosen by its position in the list.
 */
export const getSubjectLook = (
  code: string | null | undefined,
  name: string | null | undefined,
  position = 0,
): SubjectLook => {
  const key = `${code ?? ""} ${name ?? ""}`.toLowerCase();
  if (key.includes("algebra")) return LOOKS.algebra;
  if (/geometr/.test(key)) return LOOKS.geometriya;
  if (/certificate|sertifikat/.test(key)) return LOOKS.sertifikat;
  if (/majburiy|school_math|dtm/.test(key)) return LOOKS.majburiy;
  return LOOKS[ORDER[position % ORDER.length]];
};
