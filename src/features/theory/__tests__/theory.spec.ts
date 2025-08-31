import { describe, it, expect } from 'vitest';
import { literalFromRoman, toRoman, type Key } from '../../theory/api';
import { parseToken } from '../../theory/lib/roman';
import { transposeTonic } from '../../theory/lib/notes';

const M = (tonic: string): Key => ({ tonic, mode: 'major' });
const m = (tonic: string): Key => ({ tonic, mode: 'minor' });

function text(node: any): string {
  // literalFromRoman returns JSX; extract text for test purposes.
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(text).join('');
  if (node.props && node.props.children) return text(node.props.children);
  return String(node);
}

describe('A) Deterministic mapping (C major)', () => {
  const K = M('C');
  it('Diatonic triads', () => {
    expect(text(literalFromRoman('I', K))).toBe('C');
    expect(text(literalFromRoman('ii', K))).toBe('Dm');
    expect(text(literalFromRoman('iii', K))).toBe('Em');
    expect(text(literalFromRoman('IV', K))).toBe('F');
    expect(text(literalFromRoman('V', K))).toBe('G');
    expect(text(literalFromRoman('vi', K))).toBe('Am');
    expect(text(literalFromRoman('vii°', K))).toBe('Bdim');
  });
  it('Extensions', () => {
    expect(text(literalFromRoman('V^7', K))).toBe('G7');
    expect(text(literalFromRoman('IV^maj7', K))).toBe('Fmaj7');
    expect(text(literalFromRoman('ii^7', K))).toBe('Dm7');
  });
  it('Secondary dominants', () => {
    expect(text(literalFromRoman('V/ii', K))).toBe('A');
    expect(text(literalFromRoman('V/vi', K))).toBe('E');
    expect(text(literalFromRoman('V/V', K))).toBe('D');
  });
  it('Borrowed/altered', () => {
    expect(text(literalFromRoman('bII', K))).toBe('Db');
    expect(text(literalFromRoman('bIII', K))).toBe('Eb');
    expect(text(literalFromRoman('bVI', K))).toBe('Ab');
    expect(text(literalFromRoman('bVII', K))).toBe('Bb');
  });
});

describe('B) Flat-key spelling and minor-mode behavior', () => {
  it('Db major spellings', () => {
    const K = M('Db');
    expect(text(literalFromRoman('V', K))).toBe('Ab');
    expect(text(literalFromRoman('IV', K))).toBe('Gb');
    expect(text(literalFromRoman('bVII', K))).toBe('Cb');
  });
  it('A minor basics', () => {
    const K = m('A');
    expect(text(literalFromRoman('i', K))).toBe('Am');
    expect(text(literalFromRoman('iv', K))).toBe('Dm');
    expect(text(literalFromRoman('V^7', K))).toBe('E7');
  });
});

describe('C) Invariants / properties', () => {
  it('Enharmonic preference policy', () => {
    // C major prefers sharps: bVII in C uses Bb because accidental overrides preference
    expect(text(literalFromRoman('bVII', M('C')))).toBe('Bb');
    // Db major prefers flats
    expect(text(literalFromRoman('V', M('Db')))).toBe('Ab');
  });

  it('Transposition inverse property', () => {
    const tonics = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
    for (const t of tonics) {
      for (let s = -12; s <= 12; s++) {
        const x = transposeTonic(t, s);
        const back = transposeTonic(x, -s);
        expect(back).toBe(t);
      }
    }
  });

  it('Diatonic inverse through toRoman when available', () => {
    const K = M('C');
    const diat = ['I','ii','iii','IV','V','vi','vii°'];
    for (const R of diat) {
      const lit = text(literalFromRoman(R, K));
      const R2 = typeof toRoman === 'function' ? toRoman(R) : R;
      expect(text(literalFromRoman(R2, K))).toBe(lit);
      expect(parseToken(R)).not.toBeNull();
    }
  });

  it('Idempotence', () => {
    const K = M('C');
    const tok = 'V^7/ii';
    const a = text(literalFromRoman(tok, K));
    const b = text(literalFromRoman(tok, K));
    expect(a).toBe(b);
  });
});

describe('D) Edge cases', () => {
  it('Unknown/empty tokens are safe and pass-through', () => {
    const K = M('C');
    // empty -> empty
    expect(text(literalFromRoman('', K))).toBe('');
    // unknown pattern -> returns token text (implementation returns token)
    expect(text(literalFromRoman('XYZ', K))).toBe('XYZ');
  });

  it('Half-diminished quality maps to m7b5 when lowercased with ø', () => {
    const p = parseToken('iiø');
    expect(p?.halfdim).toBe(true);
  });

  it('Secondary math: V/x is a perfect fifth above target degree', () => {
    const K = M('C');
    // ii -> D; V/ii -> A
    expect(text(literalFromRoman('V/ii', K))).toBe('A');
  });

  it('Multi-digit extensions supported', () => {
    const K = M('C');
    expect(text(literalFromRoman('V^13', K))).toBe('G13');
    expect(text(literalFromRoman('ii^9', K))).toBe('Dm9');
  });
});

// Property-based mini checks
const TONICS = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const DIAT = ['I','ii','iii','IV','V','vi','vii°'];

describe('Property checks across all keys', () => {
  it('literalFromRoman yields valid literal strings for core diatonic degrees', () => {
    for (const t of TONICS) {
      for (const mode of ['major','minor'] as const) {
        const K: Key = { tonic: t, mode };
        for (const R of DIAT) {
          const s = text(literalFromRoman(R, K));
          expect(s).toMatch(/^[A-G](?:b|#)?(?:m|dim|m7b5)?(?:\d+|maj7)?$/);
        }
      }
    }
  });
});
