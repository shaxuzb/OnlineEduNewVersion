import { ImageSourcePropType } from "react-native";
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
  illustration: ImageSourcePropType;
};

const ILLUSTRATIONS = {
  algebra: require("@/src/assets/icons/subjects/algebra.png"),
  geometry: require("@/src/assets/icons/subjects/geometry.png"),
  nationalCertificate: require("@/src/assets/icons/subjects/milliysertificat.png"),
  school: require("@/src/assets/icons/subjects/bolalar.png"),
  generic: require("@/src/assets/icons/subjects/bolalar3.png"),
} as const;

const BY_CODE: Record<string, SubjectAppearance> = {
  ALGEBRA: {
    accent: "blue",
    badge: { kind: "text", value: "Σ" },
    subtitle: "Formulalar olamiga qadam qo‘ying",
    illustration: ILLUSTRATIONS.algebra,
  },
  GEOMETRY: {
    accent: "violet",
    badge: { kind: "icon", name: "math-compass" },
    subtitle: "Shakllar va fazoni kashf eting",
    illustration: ILLUSTRATIONS.geometry,
  },
  NATIONAL_CERTIFICATE: {
    accent: "green",
    badge: { kind: "text", value: "A+" },
    subtitle: "Yuqori natija sari ishonchli yo‘l",
    illustration: ILLUSTRATIONS.nationalCertificate,
  },
};

/**
 * Subjects the API knows only by name. These illustrations match what the
 * previous home screen showed for them.
 */
const ILLUSTRATION_BY_NAME: Record<string, ImageSourcePropType> = {
  "Maktab Dasturi": ILLUSTRATIONS.school,
  "Digital SAT": ILLUSTRATIONS.generic,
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
 * Visual identity of a subject. Known codes get a fixed look; anything new
 * coming from the API still renders, with a rotating accent and its initials.
 */
export const getSubjectAppearance = (
  subjectCode: string,
  subjectName: string,
  position: number,
): SubjectAppearance => {
  const known = BY_CODE[subjectCode.trim().toUpperCase()];
  if (known) return known;

  return {
    accent: FALLBACK_ACCENTS[position % FALLBACK_ACCENTS.length],
    badge: { kind: "text", value: toInitials(subjectName) || "?" },
    subtitle: null,
    illustration: ILLUSTRATION_BY_NAME[subjectName] ?? ILLUSTRATIONS.generic,
  };
};
