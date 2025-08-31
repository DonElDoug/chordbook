import type { Section, Repeat } from '../types';

// Generate unique repeat ID
export const generateRepeatId = (): string => `repeat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Get absolute bar index within a section
export const getAbsoluteBarIndex = (rowIndex: number, barIndex: number): number => {
  return rowIndex * 4 + barIndex;
};

// Get row and bar indices from absolute bar index
export const getRowBarFromAbsolute = (absIndex: number): { rowIndex: number; barIndex: number } => {
  const rowIndex = Math.floor(absIndex / 4);
  const barIndex = absIndex % 4;
  return { rowIndex, barIndex };
};

// Find repeat that includes a specific bar
export const findRepeatAtBar = (repeats: Repeat[], absBarIndex: number): Repeat | null => {
  return repeats.find(r => absBarIndex === r.startAbs || absBarIndex === r.endAbs) || null;
};

// Check if a bar is the start of a repeat
export const isRepeatStart = (repeats: Repeat[], absBarIndex: number): Repeat | null => {
  return repeats.find(r => r.startAbs === absBarIndex) || null;
};

// Check if a bar is the end of a repeat
export const isRepeatEnd = (repeats: Repeat[], absBarIndex: number): Repeat | null => {
  return repeats.find(r => r.endAbs === absBarIndex) || null;
};

// Add a new repeat to a section
export const addRepeat = (section: Section, startAbs: number, endAbs: number, count = 2): Section => {
  const id = generateRepeatId();
  const newRepeat: Repeat = {
    id,
    startAbs: Math.min(startAbs, endAbs),
    endAbs: Math.max(startAbs, endAbs),
    count
  };
  
  const repeats = section.repeats || [];
  
  // Remove any overlapping repeats to prevent ambiguity
  const filteredRepeats = repeats.filter(r => 
    !(r.startAbs <= newRepeat.endAbs && r.endAbs >= newRepeat.startAbs)
  );
  
  return {
    ...section,
    repeats: [...filteredRepeats, newRepeat]
  };
};

// Remove a repeat from a section
export const removeRepeat = (section: Section, repeatId: string): Section => {
  if (!section.repeats) return section;
  
  return {
    ...section,
    repeats: section.repeats.filter(r => r.id !== repeatId)
  };
};

// Update repeat count
export const updateRepeatCount = (section: Section, repeatId: string, count: number): Section => {
  if (!section.repeats) return section;
  
  return {
    ...section,
    repeats: section.repeats.map(r => 
      r.id === repeatId ? { ...r, count: Math.max(1, Math.min(8, count)) } : r
    )
  };
};

// Get total bars in a section
export const getTotalBarsInSection = (section: Section): number => {
  return section.rows.reduce((total, row) => total + row.length, 0);
};

// Validate that repeat indices are within section bounds
export const validateRepeat = (section: Section, startAbs: number, endAbs: number): boolean => {
  const totalBars = getTotalBarsInSection(section);
  return startAbs >= 0 && endAbs >= 0 && startAbs < totalBars && endAbs < totalBars;
};
