import { describe, it, expect } from 'vitest';
import { toChord, toRoman, type Key } from '../../theory/api';
import { parseToken } from '../../theory/lib/roman';

const maj = (tonic: string): Key => ({ tonic, mode: 'major' });
const min = (tonic: string): Key => ({ tonic, mode: 'minor' });

describe('theory conversions', () => {
  it('C major mappings: I→C, ii→Dm, V^7→G7, bVII→Bb', () => {
    const k = maj('C');
    expect(toChord('I', k)).toEqual({ root: 'C', suffix: '', ext: undefined });
    expect(toChord('ii', k)).toEqual({ root: 'D', suffix: 'm', ext: undefined });
    expect(toChord('V^7', k)).toEqual({ root: 'G', suffix: '', ext: '7' });
    expect(toChord('bVII', k)).toEqual({ root: 'Bb', suffix: '', ext: undefined });
  });

  it('Db major mappings: V→Ab; iv→Gb and minor behavior across modes', () => {
    const kMaj = maj('Db');
    const kMin = min('Db');
    expect(toChord('V', kMaj)).toEqual({ root: 'Ab', suffix: '', ext: undefined });
    // In major, iv is minor: Gb minor suffix expected
    expect(toChord('iv', kMaj)).toEqual({ root: 'Gb', suffix: 'm', ext: undefined });
    // In minor key, iv is typically minor too
    expect(toChord('iv', kMin)).toEqual({ root: 'Gb', suffix: 'm', ext: undefined });
  });

  it('Inverse property: toChord(toRoman(chord,key), key) ≈ chord for diatonic cases', () => {
    const k = maj('C');
    const cases = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    for (const tok of cases) {
      const roman = toRoman(tok);
      const lit = toChord(roman, k);
      expect(lit).not.toBeNull();
      const back = toChord(toRoman(tok), k);
      expect(back).toEqual(lit);
    }
  });
});

describe('parseExtension coverage', () => {
  it('parses extensions with caret and retains secondary dominants', () => {
    const p1 = parseToken('V^9');
    expect(p1?.ext).toBe('9');
    const p2 = parseToken('V^7/ii');
    expect(p2?.ext).toBe('7');
    expect(p2?.secondary).toBeTruthy();
    expect(p2?.secondary?.deg).toBe(2);
  });

  it('supports diminished and half-diminished qualities', () => {
    const d1 = parseToken('vii°');
    expect(d1?.dim).toBe(true);
    const h1 = parseToken('viiø');
    expect(h1?.halfdim).toBe(true);
  });
});
