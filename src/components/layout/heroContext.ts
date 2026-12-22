import { createContext, useContext } from "react";
import { Animated } from "react-native";

export type HeroState = {
  /** Height of the hero: how far the content scrolls until it is gone. */
  heroHeight: number;
  /** Scroll position of the content, driven natively. */
  scrollY: Animated.Value;
};

export const HeroContext = createContext<HeroState>({
  heroHeight: 0,
  scrollY: new Animated.Value(0),
});

export const useHero = () => useContext(HeroContext);

/** Where to settle after a drag that ended with the hero half gone. */
export const getSnapOffset = (y: number, heroHeight: number): number | null => {
  // A native scroll can stop a fraction of a point short of its target.
  if (y < 1 || y > heroHeight - 1) return null;
  return y > heroHeight / 2 ? heroHeight : 0;
};
