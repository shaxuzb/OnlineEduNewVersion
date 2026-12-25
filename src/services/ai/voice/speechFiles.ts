import * as FileSystem from "expo-file-system";
import { speakLines } from "./geminiSpeech";

const FOLDER = `${FileSystem.cacheDirectory}tutor-voice/`;
/** About 60 MB; then the phone gets its space back. */
const MAX_FILES = 400;

const fileOf = (line: string) => {
  // Two short hashes: one alone would now and then say a wrong line.
  let first = 5381;
  let second = 52711;
  for (let at = 0; at < line.length; at++) {
    const code = line.charCodeAt(at);
    first = (Math.imul(first, 33) ^ code) >>> 0;
    second = (Math.imul(second, 31) + code) >>> 0;
  }
  return `${FOLDER}${first.toString(36)}-${second.toString(36)}.wav`;
};

const openFolder = async (): Promise<Set<string>> => {
  const { exists } = await FileSystem.getInfoAsync(FOLDER);
  const names = exists ? await FileSystem.readDirectoryAsync(FOLDER) : [];
  if (exists && names.length <= MAX_FILES) return new Set(names);
  await FileSystem.deleteAsync(FOLDER, { idempotent: true });
  await FileSystem.makeDirectoryAsync(FOLDER, { intermediates: true });
  return new Set();
};

export type SpeechFiles = Record<string, string>;

/** Being read now: a lesson opened again waits for the same recordings. */
const running = new Map<string, Promise<void>>();

const record = (lines: string[]): Promise<void> => {
  const key = lines.join("\n");
  const current = running.get(key);
  if (current) return current;
  const recording = speakLines(lines)
    .then((recordings) =>
      Promise.all(
        lines.map((line, index) =>
          FileSystem.writeAsStringAsync(
            fileOf(line),
            recordings[index].base64,
            { encoding: FileSystem.EncodingType.Base64 },
          ),
        ),
      ),
    )
    .then(() => undefined)
    .finally(() => running.delete(key));
  running.set(key, recording);
  return recording;
};

/**
 * Recordings of the lines, each batch as soon as it is ready. A line that was
 * read once is not asked for again: the voice is the slow and costly part.
 */
export const prepareSpeech = async (
  batches: string[][],
  onReady: (files: SpeechFiles) => void,
): Promise<void> => {
  const saved = await openFolder();
  const isSaved = (line: string) => saved.has(fileOf(line).split("/").pop()!);
  const filesOf = (lines: string[]) =>
    Object.fromEntries(lines.map((line) => [line, fileOf(line)]));

  onReady(filesOf(batches.flat().filter(isSaved)));
  // A batch without a voice does not take it from the other one.
  await Promise.allSettled(
    batches.map(async (batch) => {
      const missing = batch.filter((line) => !isSaved(line));
      if (!missing.length) return;
      await record(missing);
      onReady(filesOf(missing));
    }),
  );
};
