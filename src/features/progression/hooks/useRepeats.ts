import { useState, useCallback } from 'react';
import type { Section, Repeat } from '../types';
import { 
  addRepeat, 
  removeRepeat, 
  updateRepeatCount, 
  isRepeatStart,
  isRepeatEnd,
  validateRepeat
} from '../utils/repeatUtils';

export interface UseRepeatsReturn {
  pendingRepeatStart: { sectionIndex: number; absBarIndex: number } | null;
  pendingRepeatEnd: { sectionIndex: number; absBarIndex: number } | null;
  setPendingRepeatStart: (pending: { sectionIndex: number; absBarIndex: number } | null) => void;
  setPendingRepeatEnd: (pending: { sectionIndex: number; absBarIndex: number } | null) => void;
  setRepeatStart: (sectionIndex: number, absBarIndex: number) => void;
  setRepeatEnd: (sectionIndex: number, absBarIndex: number) => void;
  clearRepeat: (sectionIndex: number, repeatId: string) => void;
  updateCount: (sectionIndex: number, repeatId: string, count: number) => void;
  getRepeatAtBar: (section: Section, absBarIndex: number) => {
    repeat: Repeat | null;
    role: 'start' | 'end' | null;
  };
}

export const useRepeats = (
  sections: Section[],
  setSections: (sections: Section[]) => void
): UseRepeatsReturn => {
  const [pendingRepeatStart, setPendingRepeatStart] = useState<{ sectionIndex: number; absBarIndex: number } | null>(null);
  const [pendingRepeatEnd, setPendingRepeatEnd] = useState<{ sectionIndex: number; absBarIndex: number } | null>(null);

  const setRepeatStart = useCallback((sectionIndex: number, absBarIndex: number) => {
    const section = sections[sectionIndex];
    if (!section) return;

    if (pendingRepeatEnd !== null) {
      // Complete repeat with pending end (End → Start workflow)
      if (pendingRepeatEnd.sectionIndex === sectionIndex && 
          validateRepeat(section, absBarIndex, pendingRepeatEnd.absBarIndex)) {
        const updatedSection = addRepeat(section, absBarIndex, pendingRepeatEnd.absBarIndex);
        const newSections = [...sections];
        newSections[sectionIndex] = updatedSection;
        setSections(newSections);
      }
      setPendingRepeatEnd(null);
      setPendingRepeatStart(null);
    } else {
      // Set as pending start (Start → End workflow)
      setPendingRepeatStart({ sectionIndex, absBarIndex });
      setPendingRepeatEnd(null); // Clear any pending end
    }
  }, [sections, setSections, pendingRepeatEnd]);

  const setRepeatEnd = useCallback((sectionIndex: number, absBarIndex: number) => {
    const section = sections[sectionIndex];
    if (!section) return;

    if (pendingRepeatStart !== null) {
      // Complete repeat with pending start (Start → End workflow)
      if (pendingRepeatStart.sectionIndex === sectionIndex && 
          validateRepeat(section, pendingRepeatStart.absBarIndex, absBarIndex)) {
        const updatedSection = addRepeat(section, pendingRepeatStart.absBarIndex, absBarIndex);
        const newSections = [...sections];
        newSections[sectionIndex] = updatedSection;
        setSections(newSections);
      }
      setPendingRepeatStart(null);
      setPendingRepeatEnd(null);
    } else {
      // Set as pending end (End → Start workflow)
      setPendingRepeatEnd({ sectionIndex, absBarIndex });
      setPendingRepeatStart(null); // Clear any pending start
    }
  }, [sections, setSections, pendingRepeatStart]);

  const clearRepeat = useCallback((sectionIndex: number, repeatId: string) => {
    const section = sections[sectionIndex];
    if (!section) return;

    const updatedSection = removeRepeat(section, repeatId);
    const newSections = [...sections];
    newSections[sectionIndex] = updatedSection;
    setSections(newSections);
    
    // Clear both pending states if they were part of this repeat
    setPendingRepeatStart(null);
    setPendingRepeatEnd(null);
  }, [sections, setSections]);

  const updateCount = useCallback((sectionIndex: number, repeatId: string, count: number) => {
    const section = sections[sectionIndex];
    if (!section) return;

    const updatedSection = updateRepeatCount(section, repeatId, count);
    const newSections = [...sections];
    newSections[sectionIndex] = updatedSection;
    setSections(newSections);
  }, [sections, setSections]);

  const getRepeatAtBar = useCallback((section: Section, absBarIndex: number) => {
    const repeats = section.repeats || [];
    
    const startRepeat = isRepeatStart(repeats, absBarIndex);
    if (startRepeat) {
      return { repeat: startRepeat, role: 'start' as const };
    }
    
    const endRepeat = isRepeatEnd(repeats, absBarIndex);
    if (endRepeat) {
      return { repeat: endRepeat, role: 'end' as const };
    }
    
    return { repeat: null, role: null };
  }, []);

  return {
    pendingRepeatStart,
    pendingRepeatEnd,
    setPendingRepeatStart,
    setPendingRepeatEnd,
    setRepeatStart,
    setRepeatEnd,
    clearRepeat,
    updateCount,
    getRepeatAtBar
  };
};
