/**
 * Theory API (pure rendering helpers)
 */
import React from 'react';
import { noteName } from '../lib/notes';
import { degreeToIndex, parseToken, qualitySuffix, type Key } from '../lib/roman';

/** Roman to literal chord pieces (no HTML). */
export function toChord(token: string, key: Key): { root: string; suffix: string; ext?: string } | null {
  const pr = parseToken(token);
  if (!pr) return null;
  const idx = degreeToIndex(key, pr);
  const root = noteName(idx, key.tonic);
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
