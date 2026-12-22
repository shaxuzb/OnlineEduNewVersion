// Mutable because react-native-linear-gradient types `colors` as `(string | number)[]`.
export type GradientStops = string[];

export type AccentKey = "blue" | "violet" | "green" | "amber";
export type ToneKey = AccentKey | "red" | "teal";

export type Tone = {
  gradient: GradientStops;
  /** Readable on a white card: text, thin bars, small icons. */
  solid: string;
  /** Background and text of a small label. */
  soft: string;
  onSoft: string;
  glow: string;
};

export type ButtonVariant =
  "primary" | "secondary" | "success" | "danger" | "premium";

export type ButtonColors = {
  gradient: GradientStops;
  text: string;
  glow: string;
  gloss: number;
};

export type Palette = {
  isDark: boolean;
  /** Blue area behind the header, top to bottom. */
  header: GradientStops;
  sheet: GradientStops;
  card: string;
  /** Quiet fill inside a card. */
  inset: string;
  insetBorder: string;
  /** Fill and outline of a chosen option. */
  selected: string;
  heading: string;
  text: string;
  muted: string;
  primary: string;
  link: string;
  danger: string;
  success: string;
  divider: string;
  track: string;
  field: string;
  fieldBorder: string;
  placeholder: string;
  iconChip: GradientStops;
  shadow: string;
  overlay: string;
  skeleton: string;
  tabBar: { surface: GradientStops; pill: string; label: string; edge: string };
  tones: Record<ToneKey, Tone>;
  buttons: Record<ButtonVariant, ButtonColors>;
};

const lightPalette: Palette = {
  isDark: false,
  header: ["#2A74FF", "#1B5AEB", "#2368F0"],
  sheet: ["#FAFBFF", "#F1F5FE"],
  card: "#FFFFFF",
  inset: "#F3F6FE",
  insetBorder: "#E0E8FA",
  selected: "#E4EDFF",
  heading: "#12318D",
  text: "#1F2D63",
  muted: "#56628C",
  primary: "#1F5CF5",
  link: "#1F4FD0",
  danger: "#BD2632",
  success: "#0F6E4F",
  divider: "#E6ECFA",
  track: "#DFE6F7",
  field: "#FFFFFF",
  fieldBorder: "#DFE7FB",
  placeholder: "#6B769C",
  iconChip: ["#EAF1FF", "#D9E5FF"],
  shadow: "rgba(37, 74, 190, 0.12)",
  overlay: "rgba(10, 28, 96, 0.55)",
  skeleton: "rgba(37, 74, 190, 0.1)",
  tabBar: {
    surface: ["#FFFFFF", "#EAF0FF"],
    pill: "#FFFFFF",
    label: "#4A57A8",
    edge: "#FFFFFF",
  },
  tones: {
    blue: {
      gradient: ["#5F9AFD", "#1A69F9"],
      solid: "#1A63F0",
      soft: "#E0EAFF",
      onSoft: "#1F4FD0",
      glow: "rgba(26, 105, 249, 0.28)",
    },
    violet: {
      gradient: ["#9B90FC", "#7168F5"],
      solid: "#6257E8",
      soft: "#ECEAFF",
      onSoft: "#5346D6",
      glow: "rgba(113, 104, 245, 0.28)",
    },
    green: {
      gradient: ["#6DDBBF", "#35B891"],
      solid: "#12805F",
      soft: "#DDF6EC",
      onSoft: "#0F6E4F",
      glow: "rgba(53, 184, 145, 0.28)",
    },
    amber: {
      gradient: ["#FFC848", "#F79D22"],
      solid: "#B06000",
      soft: "#FFF0D2",
      onSoft: "#8A4B00",
      glow: "rgba(247, 157, 34, 0.28)",
    },
    red: {
      gradient: ["#F7868A", "#D93A45"],
      solid: "#BD2632",
      soft: "#FFE6E7",
      onSoft: "#BD2632",
      glow: "rgba(217, 58, 69, 0.28)",
    },
    teal: {
      gradient: ["#4FD3D8", "#168F98"],
      solid: "#0F7A82",
      soft: "#DAF5F6",
      onSoft: "#0B6269",
      glow: "rgba(22, 143, 152, 0.28)",
    },
  },
  buttons: {
    primary: {
      gradient: ["#4A8BFF", "#1A55F1"],
      text: "#FFFFFF",
      glow: "rgba(31, 92, 245, 0.3)",
      gloss: 0.45,
    },
    secondary: {
      gradient: ["#FFFFFF", "#F1F5FF"],
      text: "#1F5CF5",
      glow: "rgba(37, 74, 190, 0.14)",
      gloss: 1,
    },
    success: {
      gradient: ["#37C496", "#0D7D5B"],
      text: "#FFFFFF",
      glow: "rgba(20, 140, 100, 0.28)",
      gloss: 0.45,
    },
    danger: {
      gradient: ["#F7686B", "#CF2F3A"],
      text: "#FFFFFF",
      glow: "rgba(210, 50, 60, 0.26)",
      gloss: 0.45,
    },
    premium: {
      gradient: ["#FFD25E", "#FFAC1F"],
      text: "#4A2C00",
      glow: "rgba(240, 150, 20, 0.32)",
      gloss: 0.6,
    },
  },
};

const DARK_GLOW = "rgba(0, 0, 0, 0.35)";

const darkPalette: Palette = {
  isDark: true,
  header: ["#2450BE", "#173B98", "#1B44A8"],
  sheet: ["#131C3A", "#0E152D"],
  card: "#1C274B",
  inset: "#16203F",
  insetBorder: "#2B3866",
  selected: "#243A78",
  heading: "#E9EFFF",
  text: "#DCE5FF",
  muted: "#9FADD8",
  primary: "#7FA9FF",
  link: "#8FB3FF",
  danger: "#FF8C92",
  success: "#5FD9AE",
  divider: "#2A3661",
  track: "#2C3A6B",
  field: "#16203F",
  fieldBorder: "#2F3D70",
  placeholder: "#8492BF",
  iconChip: ["#2A3D7C", "#22336B"],
  shadow: "rgba(0, 0, 0, 0.28)",
  overlay: "rgba(3, 7, 24, 0.68)",
  skeleton: "rgba(159, 173, 216, 0.16)",
  tabBar: {
    surface: ["#202C55", "#19234A"],
    pill: "#2C3B70",
    label: "#A9B6E2",
    edge: "#2F3D70",
  },
  tones: {
    blue: {
      gradient: ["#4C86EE", "#1D55CE"],
      solid: "#82ABFF",
      soft: "#24386F",
      onSoft: "#A9C4FF",
      glow: DARK_GLOW,
    },
    violet: {
      gradient: ["#8177E6", "#564BC9"],
      solid: "#ADA4FF",
      soft: "#322F68",
      onSoft: "#C6C0FF",
      glow: DARK_GLOW,
    },
    green: {
      gradient: ["#46B798", "#1E8567"],
      solid: "#62D9B2",
      soft: "#16423D",
      onSoft: "#7CE5C2",
      glow: DARK_GLOW,
    },
    amber: {
      gradient: ["#E9AE3A", "#C4740F"],
      solid: "#FFC55C",
      soft: "#4A3A1E",
      onSoft: "#FFD58A",
      glow: DARK_GLOW,
    },
    red: {
      gradient: ["#E06A70", "#B32B36"],
      solid: "#FF8C92",
      soft: "#4B2639",
      onSoft: "#FFA9AD",
      glow: DARK_GLOW,
    },
    teal: {
      gradient: ["#3DB4BA", "#117079"],
      solid: "#5FD8DE",
      soft: "#123E48",
      onSoft: "#84E6EA",
      glow: DARK_GLOW,
    },
  },
  buttons: {
    ...lightPalette.buttons,
    primary: {
      gradient: ["#4A8BFF", "#1F58E8"],
      text: "#FFFFFF",
      glow: DARK_GLOW,
      gloss: 0.3,
    },
    secondary: {
      gradient: ["#2A3868", "#222F5A"],
      text: "#A9C4FF",
      glow: DARK_GLOW,
      gloss: 0.12,
    },
  },
};

export const getPalette = (isDark: boolean): Palette =>
  isDark ? darkPalette : lightPalette;
