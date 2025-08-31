/**
 * Roman numeral parsing & mapping (pure)
 */

export type Mode = "major" | "minor";
export interface Key { tonic: string; mode: Mode }

export const DEGREE_STEPS: Record<Mode, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10]
};

export interface ParsedRoman {
  acc: -1 | 0 | 1;
  deg: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  lower: boolean;
  dim: boolean;
  halfdim: boolean;
  ext: string;
  secondary?: { acc: -1 | 0 | 1; deg: 1 | 2 | 3 | 4 | 5 | 6 | 7 }
}

/** Parse a roman token into parts. Returns null for empty/invalid. */
export function parseToken(raw: string): ParsedRoman | null {
  const t = raw.trim();
  if (!t) return null;
  const re = /^(?<acc>b|#)?(?<roman>i{1,3}|iv|v|vi{0,2}|vii|I{1,3}|IV|V|VI{0,2}|VII)(?<qual>[°ø])?(?:\^(?<ext>[^/|]+))?(?:\/(?<secacc>b|#)?(?<sec>(?:i{1,3}|iv|v|vi{0,2}|vii|I{1,3}|IV|V|VI{0,2}|VII)))?$/;
  const m = t.match(re);
  if (!m || !m.groups) return null;
  const map: Record<string, 1 | 2 | 3 | 4 | 5 | 6 | 7> = { i:1, ii:2, iii:3, iv:4, v:5, vi:6, vii:7 };
  const roman = m.groups.roman;
  const lower = roman === roman.toLowerCase();
  const deg = map[roman.toLowerCase()];
  const acc = m.groups.acc === '#' ? 1 : m.groups.acc === 'b' ? -1 : 0;
  const qual = m.groups.qual ?? '';
  const ext = m.groups.ext ?? '';
  const sec = m.groups.sec;
  const secacc = m.groups.secacc === '#' ? 1 : m.groups.secacc === 'b' ? -1 : 0;
  const secondary = sec ? { acc: secacc as -1 | 0 | 1, deg: map[sec.toLowerCase()] } : undefined;

  return { acc: acc as -1 | 0 | 1, deg, lower, dim: qual === '°', halfdim: qual === 'ø', ext, secondary };
}

/** Map roman to pitch index in key */
export function degreeToIndex(key: Key, p: ParsedRoman) {
  const steps = DEGREE_STEPS[key.mode];
  const tonic = idxOf(key.tonic);
  if (p.secondary) {
    const target = (tonic + steps[p.secondary.deg - 1] + p.secondary.acc + 120) % 12;
    if (p.deg === 5) return (target + 7) % 12; // V/target
    return (target + steps[p.deg - 1]) % 12;   // ii/target etc.
  }
  return (tonic + steps[p.deg - 1] + p.acc + 120) % 12;
}

/** Determine chord quality suffix for literal naming */
export function qualitySuffix(p: ParsedRoman) {
  if (p.dim) return 'dim';
  if (p.halfdim) return 'm7b5';
  return p.lower ? 'm' : '';
}

// Local imports required (avoids circular): inline small helpers
const SHARP = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"] as const;
const FLAT  = ["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"] as const;
const idxOf = (note: string) => {
  const i = (SHARP as readonly string[]).indexOf(note);
  if (i !== -1) return i; const j = (FLAT as readonly string[]).indexOf(note);
  return j !== -1 ? j : 0;
};
