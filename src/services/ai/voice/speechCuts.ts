/**
 * Cuts one recording of several lines into a file per line.
 *
 * A lesson has some twenty lines, and the voice model allows few requests, so
 * they are read in one go with long pauses between them. Everything here works
 * on the base64 text: unpacking minutes of sound in JavaScript would hold up
 * the app, while the pauses are found from a few samples in each window.
 */

const RATE = 24_000;
const BYTES_PER_SECOND = RATE * 2;
/** Six bytes are three whole samples and eight whole base64 characters. */
const BLOCK_BYTES = 6;
const BLOCK_CHARS = 8;
const WINDOW_BLOCKS = 80; // 10 ms
const BLOCKS_PER_WINDOW = 5;
const QUIET = 260;
/** Kept around a line, so that its first and last sounds are whole. */
const LEAD_BLOCKS = 480; // 60 ms
const TAIL_BLOCKS = 800; // 100 ms
/** A line this much faster or slower than the rest was cut in a wrong place. */
const MAX_PACE_DIFFERENCE = 2;

export type SpokenLine = { base64: string; seconds: number };

const BASE64 =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const VALUES = new Uint8Array(128);
for (let at = 0; at < BASE64.length; at++) VALUES[BASE64.charCodeAt(at)] = at;

const encode = (bytes: number[]) => {
  let text = "";
  for (let at = 0; at < bytes.length; at += 3) {
    const triple = (bytes[at] << 16) | (bytes[at + 1] << 8) | bytes[at + 2];
    for (const shift of [18, 12, 6, 0]) text += BASE64[(triple >> shift) & 63];
  }
  return text;
};

const little = (value: number, size: number) =>
  Array.from({ length: size }, (_, at) => (value >> (8 * at)) & 255);
const ascii = (text: string) => text.split("").map((c) => c.charCodeAt(0));

/** 54 bytes: a multiple of three, so sound can follow it in base64. */
export const wavHeader = (size: number) =>
  encode([
    ...ascii("RIFF"),
    ...little(size + 46, 4),
    ...ascii("WAVEfmt "),
    ...little(16, 4),
    ...little(1, 2),
    ...little(1, 2),
    ...little(RATE, 4),
    ...little(BYTES_PER_SECOND, 4),
    ...little(2, 2),
    ...little(16, 2),
    ...ascii("LIST"),
    ...little(2, 4),
    0,
    0,
    ...ascii("data"),
    ...little(size, 4),
  ]);

/** The first sample of a block, from its first characters. */
const sampleAt = (sound: string, block: number) => {
  const at = block * BLOCK_CHARS;
  const low =
    (VALUES[sound.charCodeAt(at)] << 2) |
    (VALUES[sound.charCodeAt(at + 1)] >> 4);
  const high =
    ((VALUES[sound.charCodeAt(at + 1)] & 15) << 4) |
    (VALUES[sound.charCodeAt(at + 2)] >> 2);
  return ((low | (high << 8)) << 16) >> 16;
};

const isQuiet = (sound: string, start: number) => {
  let power = 0;
  let count = 0;
  for (let at = 0; at < WINDOW_BLOCKS; at += BLOCKS_PER_WINDOW) {
    power += sampleAt(sound, start + at) ** 2;
    count++;
  }
  return Math.sqrt(power / count) < QUIET;
};

/**
 * `lengths`: how many letters each line has, to check the cuts. Null when the
 * recording does not fall apart into these lines.
 */
export const cutSpeech = (
  sound: string,
  lengths: number[],
): SpokenLine[] | null => {
  const total = Math.floor(sound.length / BLOCK_CHARS);
  // A WAV header is not a pause and not speech.
  const start = sound.startsWith("UklG") ? 8 : 0;
  const pauses: { from: number; to: number }[] = [];
  let first = -1;
  let last = start;
  let quietFrom = -1;
  for (let at = start; at + WINDOW_BLOCKS <= total; at += WINDOW_BLOCKS) {
    if (isQuiet(sound, at)) {
      if (quietFrom < 0) quietFrom = at;
      continue;
    }
    if (first < 0) first = at;
    else if (quietFrom >= 0) pauses.push({ from: quietFrom, to: at });
    quietFrom = -1;
    last = at + WINDOW_BLOCKS;
  }
  if (first < 0 || pauses.length < lengths.length - 1) return null;

  const cuts = pauses
    .sort((a, b) => b.to - b.from - (a.to - a.from))
    .slice(0, lengths.length - 1)
    .sort((a, b) => a.from - b.from);
  const spans = lengths.map((_, index) => ({
    from: index ? cuts[index - 1].to : first,
    to: index < cuts.length ? cuts[index].from : last,
  }));

  // Letters per block; very short lines are said slower, hence the allowance.
  const paces = spans.map(
    ({ from, to }, index) => (lengths[index] + 6) / (to - from),
  );
  const middle = [...paces].sort((a, b) => a - b)[paces.length >> 1];
  const isSound = paces.every(
    (pace) =>
      pace / middle < MAX_PACE_DIFFERENCE &&
      middle / pace < MAX_PACE_DIFFERENCE,
  );
  if (!isSound) return null;

  return spans.map(({ from, to }) => {
    const begin = Math.max(start, from - LEAD_BLOCKS);
    const end = Math.min(total, to + TAIL_BLOCKS);
    const size = (end - begin) * BLOCK_BYTES;
    return {
      base64:
        wavHeader(size) + sound.slice(begin * BLOCK_CHARS, end * BLOCK_CHARS),
      seconds: size / BYTES_PER_SECOND,
    };
  });
};
