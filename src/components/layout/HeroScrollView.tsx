import React, {
  cloneElement,
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  ScrollViewProps,
  SectionList,
  SectionListProps,
  StyleSheet,
  View,
} from "react-native";
import { getSnapOffset, useHero } from "./heroContext";

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

/** A fling reports its start within this time after the finger lifts. */
const MOMENTUM_WAIT_MS = 60;

/**
 * Scrolling content of a `CollapsibleScreen`. It starts below the hero and
 * always has room to scroll the hero away. The offset is read
 * natively; JS only settles a drag that stopped half way.
 */
export const HeroScrollView = forwardRef<ScrollView, ScrollViewProps>(
  function HeroScrollView(
    {
      contentContainerStyle,
      onLayout,
      onScroll,
      onScrollBeginDrag,
      onScrollEndDrag,
      onMomentumScrollBegin,
      onMomentumScrollEnd,
      refreshControl,
      ...rest
    },
    ref,
  ) {
    const { heroHeight, scrollY } = useHero();
    const nodeRef = useRef<ScrollView | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
      undefined,
    );
    const [viewport, setViewport] = useState(0);

    const handleScroll = useMemo(
      () =>
        Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
          // Lists need the offset in JS too, to render their next rows.
          listener: onScroll,
        }),
      [onScroll, scrollY],
    );

    useEffect(
      () => () => {
        clearTimeout(timerRef.current);
        // The next content (a skeleton, an error) starts with an open hero.
        scrollY.setValue(0);
      },
      [scrollY],
    );

    // A list passes a ref of its own, so both have to be set.
    const setRef = useCallback(
      (node: ScrollView | null) => {
        nodeRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const settle = (y: number) => {
      const target = getSnapOffset(y, heroHeight);
      if (target !== null) {
        nodeRef.current?.scrollTo({ y: target, animated: true });
      }
    };

    return (
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        {...rest}
        ref={setRef}
        onScroll={handleScroll}
        refreshControl={
          refreshControl &&
          // The spinner belongs under the hero, on the sheet.
          cloneElement(refreshControl, { progressViewOffset: heroHeight })
        }
        contentContainerStyle={[
          contentContainerStyle,
          {
            paddingTop:
              heroHeight +
              Number(
                StyleSheet.flatten(contentContainerStyle)?.paddingTop ?? 0,
              ),
            minHeight: viewport + heroHeight,
          },
        ]}
        onLayout={(event: LayoutChangeEvent) => {
          setViewport(event.nativeEvent.layout.height);
          onLayout?.(event);
        }}
        onScrollBeginDrag={(event: ScrollEvent) => {
          clearTimeout(timerRef.current);
          onScrollBeginDrag?.(event);
        }}
        onScrollEndDrag={(event: ScrollEvent) => {
          const { y } = event.nativeEvent.contentOffset;
          clearTimeout(timerRef.current);
          timerRef.current = setTimeout(() => settle(y), MOMENTUM_WAIT_MS);
          onScrollEndDrag?.(event);
        }}
        onMomentumScrollBegin={(event: ScrollEvent) => {
          clearTimeout(timerRef.current);
          onMomentumScrollBegin?.(event);
        }}
        onMomentumScrollEnd={(event: ScrollEvent) => {
          settle(event.nativeEvent.contentOffset.y);
          onMomentumScrollEnd?.(event);
        }}
      />
    );
  },
);

const renderHeroScroll = (props: ScrollViewProps) => (
  <HeroScrollView {...props} />
);

/** `SectionList` for a `CollapsibleScreen`. */
export const HeroSectionList = <Item, Section>(
  props: SectionListProps<Item, Section>,
) => <SectionList {...props} renderScrollComponent={renderHeroScroll} />;

/** Content that does not scroll, such as a skeleton or an error. */
export const HeroFill = ({ children }: { children: React.ReactNode }) => (
  <View style={[styles.fill, { paddingTop: useHero().heroHeight }]}>
    {children}
  </View>
);

const styles = StyleSheet.create({ fill: { flex: 1 } });
