/**
 * Note helpers (pure)
 */

export const SHARP = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"] as const;
export const FLAT  = ["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"] as const;

/** Should key prefer flats when spelling accidentals? */
export function preferFlats(tonic: string): boolean {
  return ["F","Bb","Eb","Ab","Db","Gb","Cb"].includes(tonic);
}

/** Index of a pitch class name (0..11) */
export function idxOf(note: string): number {
  const i = SHARP.indexOf(note as unknown as typeof SHARP[number]);
  if (i !== -1) return i;
  const j = FLAT.indexOf(note as unknown as typeof FLAT[number]);
  return j !== -1 ? j : 0;
}

/** Get pitch class name for index in context of a tonic */
export function noteName(i: number, tonicCtx: string): string {
  const arr = preferFlats(tonicCtx) ? FLAT : SHARP;
  return arr[(i + 120) % 12];
}

/** Get pitch name with accidental preference override based on parsed token acc */
export function noteNameAcc(i: number, tonicCtx: string, acc?: -1 | 0 | 1): string {
  let useFlats = preferFlats(tonicCtx);
  if (acc === -1) useFlats = true;
  if (acc === 1) useFlats = false;
  const arr = useFlats ? FLAT : SHARP;
  return arr[(i + 120) % 12];
}

/** Transpose tonic by semitones */
export function transposeTonic(tonic: string, semis: number) {
  const targetIdx = (idxOf(tonic) + semis + 120) % 12;
  const hasFlat = tonic.includes('b');
  const hasSharp = tonic.includes('#');
  // For naturals, map black-key targets to flats for determinism and invertibility
  const isBlackKey = [1,3,6,8,10].includes(targetIdx);
  let useFlats: boolean;
  if (hasFlat) useFlats = true;
  else if (hasSharp) useFlats = false;
  else if (isBlackKey) useFlats = true;
  else useFlats = preferFlats(tonic);
  const arr = useFlats ? FLAT : SHARP;
  return arr[targetIdx];
}
