/**
 * Progression domain types
 */

export type Beat = string; // Roman token or ""
export type Bar = Beat[];  // length 4
export type Row = Bar[];   // 1..4 bars

export type Repeat = {
  id: string;
  startAbs: number; // absolute bar index within section
  endAbs: number;   // absolute bar index within section
  count: number;    // 1-8 repeat count
};

export type Section = { 
  label: string; 
  rows: Row[];
  repeats?: Repeat[]; // optional for backward compatibility
};
