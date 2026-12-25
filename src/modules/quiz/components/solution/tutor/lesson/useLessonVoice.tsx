import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { StyleSheet } from "react-native";
import Video, { OnProgressData } from "react-native-video";
import {
  prepareSpeech,
  SpeechFiles,
} from "@/src/services/ai/voice/speechFiles";
import { wordEnds } from "@/src/services/ai/voice/uzbekSpeech";

/** Stays as the student left it, from one lesson to the next. */
let isVoiceWanted = true;

const PROGRESS_MS = 80;

type Line = { say: string; turn: number };
type Playing = Line & { uri: string; duration: number };

/**
 * Says every new line of the lesson. A recording that comes late is still
 * played while its line is on the screen; without one the lesson goes on in
 * writing.
 */
export const useLessonVoice = (batches: string[][], { say, turn }: Line) => {
  const [files, setFiles] = useState<SpeechFiles>({});
  const [isPreparing, setIsPreparing] = useState(true);
  const [isOn, setIsOn] = useState(isVoiceWanted);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [word, setWord] = useState(0);
  const saidTurnRef = useRef(-1);
  const uri = files[say];

  useEffect(() => {
    let isActive = true;
    prepareSpeech(batches, (ready) => {
      if (isActive) setFiles((current) => ({ ...current, ...ready }));
    })
      // Without a voice the lesson is read.
      .catch(() => undefined)
      .finally(() => isActive && setIsPreparing(false));
    return () => {
      isActive = false;
    };
  }, [batches]);

  const start = useCallback(
    (file: string) => {
      setWord(0);
      setPlaying({ say, turn, uri: file, duration: 0 });
    },
    [say, turn],
  );

  useEffect(() => {
    setPlaying((current) => (current?.turn === turn ? current : null));
    if (!isOn || !uri || saidTurnRef.current === turn) return;
    saidTurnRef.current = turn;
    start(uri);
  }, [isOn, start, turn, uri]);

  const ends = useMemo(() => wordEnds(say), [say]);
  const isTalking = playing?.turn === turn;

  const stop = useCallback(() => setPlaying(null), []);
  const onProgress = useCallback(
    ({ currentTime }: OnProgressData) => {
      const share = playing?.duration ? currentTime / playing.duration : 0;
      const at = ends.findIndex((end) => share < end);
      setWord(at < 0 ? ends.length - 1 : at);
    },
    [ends, playing?.duration],
  );

  const setVoice = useCallback((value: boolean) => {
    isVoiceWanted = value;
    // A line that was silent until now is said at once.
    if (value) saidTurnRef.current = -1;
    else setPlaying(null);
    setIsOn(value);
  }, []);

  const toggle = useCallback(() => setVoice(!isOn), [isOn, setVoice]);
  const replay = useCallback(() => {
    if (isTalking) stop();
    else if (!isOn) setVoice(true);
    else if (uri) start(uri);
  }, [isOn, isTalking, setVoice, start, stop, uri]);

  const player = isTalking ? (
    <Video
      key={`${playing.turn}-${playing.uri}`}
      source={{ uri: playing.uri }}
      ignoreSilentSwitch="ignore"
      progressUpdateInterval={PROGRESS_MS}
      onLoad={({ duration }) =>
        setPlaying((current) => current && { ...current, duration })
      }
      onProgress={onProgress}
      onEnd={stop}
      onError={stop}
      style={styles.player}
    />
  ) : null;

  return {
    player,
    isOn,
    isTalking,
    /** The word being said, while the tutor talks. */
    word: isTalking ? word : -1,
    status: uri ? "ready" : isPreparing ? "preparing" : "missing",
    toggle,
    replay,
  } as const;
};

const styles = StyleSheet.create({
  player: { position: "absolute", width: 1, height: 1, opacity: 0 },
});
