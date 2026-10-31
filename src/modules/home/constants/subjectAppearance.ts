import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SubjectAccentKey } from "@/src/theme";

type CommunityIconName = React.ComponentProps<
  typeof MaterialCommunityIcons
>["name"];

export type SubjectBadge =
  { kind: "text"; value: string } | { kind: "icon"; name: CommunityIconName };

export type SubjectAppearance = {
  accent: SubjectAccentKey;
  badge: SubjectBadge;
  subtitle: string | null;
};

const ALGEBRA: SubjectAppearance = {
  accent: "blue",
  badge: { kind: "text", value: "Σ" },
  subtitle: "Formulalar olamiga qadam qo‘ying",
};

const GEOMETRY: SubjectAppearance = {
  accent: "violet",
  badge: { kind: "icon", name: "math-compass" },
  subtitle: "Shakllar va fazoni kashf eting",
};

const NATIONAL_CERTIFICATE: SubjectAppearance = {
  accent: "green",
  badge: { kind: "text", value: "A+" },
  subtitle: "Yuqori natija sari ishonchli yo‘l",
};

const MANDATORY_MATH: SubjectAppearance = {
  accent: "amber",
  badge: { kind: "text", value: "DTM" },
  subtitle: "DTM uchun mustahkam poydevor",
};

const BY_CODE: Record<string, SubjectAppearance> = {
  ALGEBRA,
  GEOMETRY,
  NATIONAL_CERTIFICATE,
};

/** Subjects whose API code is not known yet are matched by their name. */
const BY_NAME: Record<string, SubjectAppearance> = {
  "Majburiy Matematika": MANDATORY_MATH,
};

const FALLBACK_ACCENTS: readonly SubjectAccentKey[] = [
  "blue",
  "violet",
  "green",
  "amber",
];

const toInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

/**
 * Visual identity of a subject. Known subjects get a fixed look; anything new
 * coming from the API still renders, with a rotating accent and its initials.
 */
export const getSubjectAppearance = (
  subjectCode: string,
  subjectName: string,
  position: number,
): SubjectAppearance =>
  BY_CODE[subjectCode.trim().toUpperCase()] ??
  BY_NAME[subjectName.trim()] ?? {
    accent: FALLBACK_ACCENTS[position % FALLBACK_ACCENTS.length],
    badge: { kind: "text", value: toInitials(subjectName) || "?" },
    subtitle: null,
  };
