import { useCallback } from 'react'
import type { Section } from '../types'

export function useProgressionGrid(
  _sections: Section[],
  setSections: React.Dispatch<React.SetStateAction<Section[]>>
) {
  const setBeat = useCallback((si: number, ri: number, bi: number, vi: number, tok: string) => {
    setSections(prev => prev.map((s, sIdx) => sIdx !== si ? s : ({
      ...s,
      rows: s.rows.map((r, rIdx) => rIdx !== ri ? r :
        r.map((b, bIdx) => bIdx !== bi ? b :
          b.map((v, vIdx) => vIdx !== vi ? v : tok)
        )
      )
    })));
  }, [setSections])

  const addBarToSection = useCallback((sectionIndex: number) => {
    setSections(prev => prev.map((s, si) => {
      if (si !== sectionIndex) return s
      const totalBars = s.rows.reduce((n, r) => n + r.length, 0)
      if (totalBars >= 40) return s // 40-bar limit
      const rows = s.rows.map(r => r.slice())
      if (rows.length === 0) return { ...s, rows: [[Array(4).fill('')]] as string[][][] }
      const lastRow = rows[rows.length - 1]
      if (lastRow.length < 4) {
        lastRow.push(Array(4).fill('') as string[])
      } else {
        rows.push([Array(4).fill('') as string[]])
      }
      return { ...s, rows }
    }))
  }, [setSections])

  const deleteBarFromSection = useCallback((sectionIndex: number, rowIndex: number, barIdx: number) => {
    setSections(prev => prev.map((s, si) => {
      if (si !== sectionIndex) return s
      const totalBars = s.rows.reduce((n, r) => n + r.length, 0)
      if (totalBars <= 1) return s // keep at least one bar
      const absIndex = s.rows.slice(0, rowIndex).reduce((n, r) => n + r.length, 0) + barIdx
      const flatBars = s.rows.flat()
      if (absIndex < 0 || absIndex >= flatBars.length) return s
      flatBars.splice(absIndex, 1)
      const newRows: string[][][] = []
      for (let i = 0; i < flatBars.length; i += 4) newRows.push(flatBars.slice(i, i + 4))
      return { ...s, rows: newRows }
    }))
  }, [setSections])

  // Helpers (pure computations)
  const barsBeforeRow = useCallback((sec: Section, ri: number) => {
    return sec.rows.slice(0, ri).reduce((n, r) => n + r.length, 0)
  }, [])

  const lastRowIndex = useCallback((sec: Section) => {
    return Math.max(0, sec.rows.length - 1)
  }, [])

  const lastBarIdxInLastRow = useCallback((sec: Section) => {
    const lri = Math.max(0, sec.rows.length - 1)
    return Math.max(0, (sec.rows[lri]?.length ?? 1) - 1)
  }, [])

  return {
    addBarToSection,
    deleteBarFromSection,
    setBeat,
    barsBeforeRow,
    lastRowIndex,
    lastBarIdxInLastRow,
  }
}

export type UseProgressionGrid = ReturnType<typeof useProgressionGrid>
