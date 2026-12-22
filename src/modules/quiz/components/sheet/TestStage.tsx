import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  LayoutChangeEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Screen } from "@/src/components/layout";
import QuizPdf from "../QuizPdf";
import { getSheetHeights } from "../../utils/sheetHeights";

type StageMetrics = {
  /** Resting height: the test book stays readable above it. */
  compact: number;
  /** Height after dragging up. Still leaves a strip of the book. */
  tall: number;
  /** The sheet reports when it rests, so the book can end above it. */
  onSheetResting: (isResting: boolean) => void;
};

const StageContext = createContext<StageMetrics | null>(null);

export const useTestStage = () => {
  const value = useContext(StageContext);
  if (!value) throw new Error("useTestStage must be used within TestStage");
  return value;
};

type TestStageProps = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  footer?: ReactNode;
  pdfPath: string;
  /** Layers over the book: the answer sheet and the formula keyboard. */
  children?: ReactNode;
};

/**
 * A running test: the book fills the screen and the answers open over its
 * lower part. The book is never covered or blocked, so it scrolls and zooms
 * while answers are being marked.
 */
const TestStage = ({ children, pdfPath, ...screen }: TestStageProps) => {
  const window = useWindowDimensions();
  const [stageHeight, setStageHeight] = useState(window.height);
  const [pdfInset, setPdfInset] = useState(0);
  const stageRef = useRef<View>(null);
  const bodyRef = useRef<View>(null);

  const { compact, tall } = useMemo(
    () => getSheetHeights(stageHeight),
    [stageHeight],
  );

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    setStageHeight(event.nativeEvent.layout.height);
  }, []);

  // Ends the book right above the sheet, so its last lines can be reached.
  const onSheetResting = useCallback(
    (isResting: boolean) => {
      if (!isResting) {
        setPdfInset(0);
        return;
      }
      stageRef.current?.measureInWindow((_x, stageY, _w, height) => {
        bodyRef.current?.measureInWindow((_bx, bodyY, _bw, bodyHeight) => {
          const sheetTop = stageY + height - compact;
          setPdfInset(Math.max(0, bodyY + bodyHeight - sheetTop));
        });
      });
    },
    [compact],
  );

  const metrics = useMemo(
    () => ({ compact, tall, onSheetResting }),
    [compact, onSheetResting, tall],
  );

  return (
    <StageContext.Provider value={metrics}>
      <View
        ref={stageRef}
        collapsable={false}
        style={styles.fill}
        onLayout={handleLayout}
      >
        <Screen {...screen}>
          <View
            ref={bodyRef}
            collapsable={false}
            style={[styles.fill, { paddingBottom: pdfInset }]}
          >
            <QuizPdf path={pdfPath} />
          </View>
        </Screen>
        {children}
      </View>
    </StageContext.Provider>
  );
};

const styles = StyleSheet.create({ fill: { flex: 1 } });

export default TestStage;
