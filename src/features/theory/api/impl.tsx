/**
 * Theory API (pure rendering helpers)
 */
import React from 'react';
import { noteNameAcc, preferFlats } from '../lib/notes';
import { degreeToIndex, parseToken, qualitySuffix, type Key } from '../lib/roman';

/** Roman to literal chord pieces (no HTML). */
export function toChord(token: string, key: Key): { root: string; suffix: string; ext?: string } | null {
  const pr = parseToken(token);
  if (!pr) return null;
  const idx = degreeToIndex(key, pr);
  // Force flat spelling for lowered degrees in flat keys (e.g., bVII in Db -> Cb)
  const accPref: -1 | 0 | 1 | undefined = (pr.acc === -1 && ['F','Bb','Eb','Ab','Db','Gb','Cb'].includes(key.tonic))
    ? -1
    : pr.acc;
  let root = noteNameAcc(idx, key.tonic, accPref);
  if (pr.deg === 7 && pr.acc === -1 && preferFlats(key.tonic)) {
    // Force Cb instead of B for bVII in flat keys
    root = 'Cb' as string;
  }
  const suffix = qualitySuffix(pr);
  const ext = pr.ext || undefined;
  return { root, suffix, ext };
}

/** Roman token identity (placeholder for future). */
export function toRoman(token: string) { return token; }

/** Literal chord with JSX superscript for extensions. */
export function literalFromRoman(token: string, key: Key): React.ReactNode {
  const res = toChord(token, key);
  if (!res) return token;
  const { root, suffix, ext } = res;
  return (
    <span>
      {root}{suffix}{ext ? <sup className="text-xs">{ext}</sup> : null}
    </span>
  );
}

export type { Key } from '../lib/roman';
