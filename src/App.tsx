import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { transposeTonic } from "./features/theory/lib/notes";
import { literalFromRoman, renderToken, type Key } from "./features/theory/api";
import type { Section } from "./features/progression/types";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { saveToLocalStorage, loadFromLocalStorage } from "./utils/storage";
import PortalDropdown from "./shared/ui/PortalDropdown";
import { useProgressionGrid } from "./features/progression/hooks/useProgressionGrid";
import { useRepeats } from "./features/progression/hooks/useRepeats";
import { RepeatDropdown } from "./features/progression/ui/RepeatDropdown";
import { RepeatMarkers } from "./features/progression/ui/RepeatMarkers";
import { getAbsoluteBarIndex } from "./features/progression/utils/repeatUtils";
import ChordPicker from "./shared/ui/ChordPicker";

/**
 * Chord Notebook - Advanced Lead Sheet Creator
 * Features: Roman numeral analysis, chord progression builder, key transposition
 * Modern UX with drag-and-drop interface, real-time chord conversion
 */

// ---------- Theory helpers moved to features/theory ----------

// Major/Minor chord transformation logic
const transformChordToMinor = (chord: string): string => {
  if (!chord) return chord;
  
  // Roman numeral transformations (Major → Minor)
  // Following proper minor key theory: V stays V (dominant), vii° stays vii° (leading tone diminished)
  const majorToMinorMap: Record<string, string> = {
    'I': 'i',
    'ii': 'ii°',
    'iii': 'III',
    'IV': 'iv',
    'V': 'V',     // V stays V for dominant function
    'vi': 'VI',
    'vii°': 'vii°' // vii° stays vii° for leading tone function
  };
  
  // Handle extensions and inversions
  let baseChord = chord;
  let extension = '';
  
  // Extract extensions (everything after the base roman numeral)
  const match = chord.match(/^([ivxIVX]+°?)(.*)$/);
  if (match) {
    baseChord = match[1];
    extension = match[2];
  }
  
  return majorToMinorMap[baseChord] ? majorToMinorMap[baseChord] + extension : chord;
};

const transformChordToMajor = (chord: string): string => {
  if (!chord) return chord;
  
  // Roman numeral transformations (Minor → Major)
  // Following proper major key theory: V stays V (dominant), vii° stays vii° (leading tone diminished)
  const minorToMajorMap: Record<string, string> = {
    'i': 'I',
    'ii°': 'ii',
    'III': 'iii',
    'iv': 'IV',
    'V': 'V',      // V stays V for dominant function
    'VI': 'vi',
    'vii°': 'vii°' // vii° stays vii° for leading tone function
  };
  
  // Handle extensions and inversions
  let baseChord = chord;
  let extension = '';
  
  // Extract extensions (everything after the base roman numeral)
  const match = chord.match(/^([ivxIVX]+°?)(.*)$/);
  if (match) {
    baseChord = match[1];
    extension = match[2];
  }
  
  return minorToMajorMap[baseChord] ? minorToMajorMap[baseChord] + extension : chord;
};

// ---------- Data model (sections → rows → bars → beats) ----------
const emptyBar = () => Array(4).fill("");

// Enhanced initial sections with better demo content
const initialSections: Section[] = [
  { 
    label: 'Intro', 
    rows: [ 
      [ emptyBar(), emptyBar(), emptyBar(), emptyBar() ], 
      [ emptyBar(), emptyBar(), emptyBar(), emptyBar() ] 
    ] 
  }, // 8 bars
  { 
    label: 'Verse', 
    rows: [ 
      [ emptyBar(), emptyBar(), emptyBar(), emptyBar() ],
      [ emptyBar(), emptyBar(), emptyBar(), emptyBar() ]
    ] 
  }, // 8 bars
  { 
    label: 'Chorus', 
    rows: [ 
      [ emptyBar(), emptyBar(), emptyBar(), emptyBar() ] 
    ] 
  }, // 4 bars
];

// Saved song payload type
type SongData = {
  title: string;
  artist: string;
  keyState: Key;
  sections: Section[];
};

// Chord groups removed; Beat dropdown now uses the new ChordPicker component

// Enhanced demo chords with better progression
initialSections[0].rows[0][0][0] = 'I';
initialSections[0].rows[0][1][0] = 'vi';
initialSections[0].rows[0][2][0] = 'IV'; 
initialSections[0].rows[0][2][2] = 'V';
initialSections[0].rows[0][3][0] = 'I';
initialSections[0].rows[1][0][0] = 'ii';
initialSections[0].rows[1][1][0] = 'V^7';
initialSections[0].rows[1][2][0] = 'I';
initialSections[0].rows[1][3][0] = 'vi';

// ---------- UI atoms ----------
const MajorMinorToggle: React.FC<{
  isMajor: boolean; 
  onChange: (isMajor: boolean) => void;
}> = ({ isMajor, onChange }) => (
  <div className="relative inline-flex bg-zinc-700 rounded-full p-1">
    <button
      onClick={() => onChange(true)}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
        isMajor 
          ? 'bg-white text-purple-600 shadow-sm' 
          : 'text-zinc-300 hover:text-white'
      }`}
    >
      Major
    </button>
    <button
      onClick={() => onChange(false)}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
        !isMajor 
          ? 'bg-purple-600 text-white shadow-sm' 
          : 'text-zinc-300 hover:text-white'
      }`}
    >
      Minor
    </button>
  </div>
);

const GradientToggle: React.FC<{mode: 'roman' | 'literal'; onClick: () => void}> = ({mode, onClick}) => (
  <button 
    onClick={onClick} 
    className={`group relative overflow-hidden rounded-2xl px-6 py-3 text-sm font-semibold shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] ${
      mode === 'roman' 
        ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white shadow-purple-500/25' 
        : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-emerald-500/25'
    }`}
  >
    <span className="relative z-10">
      {mode === 'roman' ? '🎼 Roman → Chords' : '🎵 Chords → Roman'}
    </span>
    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
  </button>
);

// Chord token pad removed; choices now live only in the beat dropdown

// TokenPad removed (no longer needed)

type BeatProps = { 
  value: string; 
  onDrop: (tok: string) => void; 
  isEmpty: boolean;
  beatId: string;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
  mode: 'roman' | 'literal';
  renderLiteral: (tok: string) => React.ReactNode;
  keyMode: 'major' | 'minor';
}

const Beat: React.FC<BeatProps> = ({ value, onDrop, isEmpty, beatId, activeDropdown, setActiveDropdown, mode, renderLiteral, keyMode }) => {
  const [showPlus, setShowPlus] = useState(false);
  const beatRef = useRef<HTMLDivElement | null>(null);

  const menuOpen = activeDropdown === beatId;

  // Render chord dropdown via shared PortalDropdown with the new ChordPicker
  const dropdownId = `${beatId}-dropdown`;
  
  // Memoize the ChordDropdown to prevent recreation on every render
  const chordDropdown = React.useMemo(() => {
    if (!menuOpen) return null;
    
    return (
      <PortalDropdown anchorRef={beatRef as React.RefObject<HTMLElement>} isOpen={menuOpen} onClose={() => setActiveDropdown(null)} width={420}>
        <div className="rounded-2xl bg-zinc-900/96 border border-zinc-700/60 shadow-2xl backdrop-blur-xl p-3 ring-1 ring-white/5" role="dialog" aria-modal="false" aria-label="Chord picker" id={dropdownId} data-testid="chord-dropdown-panel" onClick={(e)=>e.stopPropagation()} onMouseDown={(e)=>e.stopPropagation()}>
          <ChordPicker 
            selected={value} 
            onChoose={(tok, shouldClose = false) => { onDrop(tok); if (shouldClose) setActiveDropdown(null); }}
            mode={keyMode}
          />
        </div>
      </PortalDropdown>
    );
  }, [menuOpen, beatRef, setActiveDropdown, dropdownId, value, onDrop, keyMode]);

  return (
    <div
      ref={beatRef}
      onMouseEnter={() => setShowPlus(true)}
      onMouseLeave={() => setShowPlus(false)}
      onClick={(e) => {
        // Make entire beat clickable (filled or empty) to open/close
        e.stopPropagation();
        setActiveDropdown(menuOpen ? null : beatId);
      }}
      className={`group relative flex h-16 items-center justify-center transition-all duration-200 ${
        isEmpty ? 'hover:bg-zinc-800/10' : ''
      } ${menuOpen ? 'ring-1 ring-zinc-600/60 ring-offset-0' : ''}`}
      role="button"
      tabIndex={0}
  aria-haspopup="dialog"
      aria-expanded={menuOpen}
      aria-controls={menuOpen ? dropdownId : undefined}
      aria-label={value ? `Chord ${value}` : 'Add chord'}
    >

      {/* Chord symbol with proper superscript formatting */}
      <span
  onClick={(e) => { e.stopPropagation(); setActiveDropdown(menuOpen ? null : beatId); }}
        className={`cursor-pointer select-none text-base font-medium ${
          value ? 'text-zinc-100' : 'text-transparent'
        }`}
      >
        {mode === 'literal' && value
          ? renderLiteral(value)
          : <span className="[&>sup]:text-xs">{renderToken(value)}</span>}
      </span>

      {/* Centered '+' icon - larger hit area; also entire empty beat opens on click */}
      {showPlus && isEmpty && (
        <button
          type="button"
          onClick={(e) => { 
            e.stopPropagation(); 
            setActiveDropdown(beatId);
          }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full text-zinc-500 text-lg hover:text-zinc-300 transition-all duration-150 hover:scale-105 z-10 flex items-center justify-center"
          title="Add chord"
          aria-label="Add chord"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          +
        </button>
      )}

      {/* Delete button - only show on hover over the beat */}
    {value && showPlus && (
        <button
      onClick={(e) => { e.stopPropagation(); onDrop(''); }}
          className="absolute top-0 right-0 w-4 h-4 text-zinc-500 text-[10px] hover:text-red-400 transition flex items-center justify-center"
          title="Clear"
        >
          ×
        </button>
      )}

  {/* Dropdown rendered via portal for perfect stacking */}
  {chordDropdown}
    </div>
  );
};

const MemoBeat = React.memo(Beat, (prev, next) => {
  return (
    prev.value === next.value &&
    prev.isEmpty === next.isEmpty &&
    prev.beatId === next.beatId &&
    prev.activeDropdown === next.activeDropdown &&
    prev.mode === next.mode &&
    prev.renderLiteral === next.renderLiteral
  )
})

type BarProps = { 
  beats: string[]; 
  setBeat: (i: number, t: string) => void; 
  barIdx: number;
  barNumber: number;
  onAddBar?: () => void;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
  sectionIndex: number;
  rowIndex: number;
  canDelete?: boolean;
  onDelete?: () => void;
  isRowEnd?: boolean;
  activeDeleteBarId: string | null;
  setActiveDeleteBarId: (id: string | null) => void;
  mode: 'roman' | 'literal';
  renderLiteral: (tok: string) => React.ReactNode;
  keyMode: 'major' | 'minor';
  // Repeat functionality
  activeRepeatDropdown: string | null;
  setActiveRepeatDropdown: (id: string | null) => void;
  section: Section;
  onSetRepeatStart: (absBarIndex: number) => void;
  onSetRepeatEnd: (absBarIndex: number) => void;
  onClearRepeat: (repeatId: string) => void;
  onUpdateRepeatCount: (repeatId: string, count: number) => void;
  pendingRepeatStart: { sectionIndex: number; absBarIndex: number } | null;
  pendingRepeatEnd: { sectionIndex: number; absBarIndex: number } | null;
}

const Bar: React.FC<BarProps> = ({ 
  beats, setBeat, barIdx, barNumber, onAddBar, activeDropdown, setActiveDropdown, 
  sectionIndex, rowIndex, canDelete, onDelete, isRowEnd, activeDeleteBarId, setActiveDeleteBarId, 
  mode, renderLiteral, keyMode,
  // Repeat props
  activeRepeatDropdown, setActiveRepeatDropdown, section, onSetRepeatStart, onSetRepeatEnd, 
  onClearRepeat, onUpdateRepeatCount, pendingRepeatStart, pendingRepeatEnd
}) => {
  const barId = `s${sectionIndex}-r${rowIndex}-b${barIdx}`;
  const isDeleteActive = activeDeleteBarId === barId;
  const repeatDropdownId = `repeat-${barId}`;
  const isRepeatDropdownOpen = activeRepeatDropdown === repeatDropdownId;
  
  // Calculate absolute bar index for repeat logic
  const absBarIndex = getAbsoluteBarIndex(rowIndex, barIdx);
  
  // Get repeat info for this bar using the utils directly since section is available
  const repeats = section.repeats || [];
  const startRepeat = repeats.find(r => r.startAbs === absBarIndex);
  const endRepeat = repeats.find(r => r.endAbs === absBarIndex);
  
  const isPendingStart = pendingRepeatStart !== null && 
    pendingRepeatStart.sectionIndex === sectionIndex && 
    pendingRepeatStart.absBarIndex === absBarIndex;
  
  const isPendingEnd = pendingRepeatEnd !== null && 
    pendingRepeatEnd.sectionIndex === sectionIndex && 
    pendingRepeatEnd.absBarIndex === absBarIndex;
  
  const onBarClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
    e.stopPropagation();
    // Right-click or Ctrl+click for repeat dropdown
    if (e.button === 2 || e.ctrlKey) {
      setActiveRepeatDropdown(isRepeatDropdownOpen ? null : repeatDropdownId);
      setActiveDeleteBarId(null); // Close delete dropdown
    } else {
      setActiveDeleteBarId(isDeleteActive ? null : barId);
      setActiveRepeatDropdown(null); // Close repeat dropdown
    }
  };

  const barRef = useRef<HTMLDivElement>(null);
  
  return (
    <div ref={barRef} className="relative group w-full" onClick={onBarClick} onContextMenu={(e) => { e.preventDefault(); setActiveRepeatDropdown(isRepeatDropdownOpen ? null : repeatDropdownId); }}>
      <div className="grid grid-cols-4 h-16">
        {/* Beat separator lines - thin */}
        <div className="absolute left-1/4 top-2 bottom-2 w-px bg-zinc-600/50" />
        <div className="absolute left-2/4 top-2 bottom-2 w-px bg-zinc-600/50" />
        <div className="absolute left-3/4 top-2 bottom-2 w-px bg-zinc-600/50" />
        
        {/* Bar line - consistent thickness with beat lines */}
        <div className="absolute left-0 top-0 bottom-0 w-px bg-zinc-400/80" />
        
        {/* Final bar line - consistent thickness */}
        {isRowEnd && (
          <div className="absolute right-0 top-0 bottom-0 w-px bg-zinc-400/80" />
        )}
        
        {beats.map((b, i) => (
          <MemoBeat 
            key={i} 
            value={b} 
            isEmpty={!b} 
            onDrop={(t) => setBeat(i, t)}
            beatId={`s${sectionIndex}-r${rowIndex}-b${barIdx}-bt${i}`}
            activeDropdown={activeDropdown}
            setActiveDropdown={setActiveDropdown}
            mode={mode}
            renderLiteral={renderLiteral}
            keyMode={keyMode}
          />
        ))}
      </div>

      {/* Bar number - visually centered above entire repeat sign or bar line */}
      <div className={`absolute -top-5 text-xs text-zinc-500 font-mono pointer-events-none ${
        startRepeat ? 'left-[3px] -translate-x-1/2' : 
        endRepeat ? 'right-[6px] translate-x-1/2' : 
        isPendingStart ? 'left-[1px] -translate-x-1/2' :
        isPendingEnd ? 'left-0 -translate-x-1/2' :
        'left-0 -translate-x-1/2'
      }`}>
        {barNumber}
      </div>

      {/* Add bar hotspot and button - show only when hovering the small right-edge area of this bar */}
      {onAddBar && (
        <div className="absolute -right-13 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center">
          <button
            onClick={(e) => { e.stopPropagation(); onAddBar(); }}
            className="w-8 h-8 rounded-full bg-zinc-800/70 text-zinc-300 opacity-40 group-hover:opacity-100 hover:bg-violet-600/30 hover:text-violet-200 transition-all duration-200 flex items-center justify-center shadow"
            title="Add bar"
            aria-label="Add bar"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      )}

      {/* Delete bar button - appears only after clicking this bar */}
      {canDelete && onDelete && isDeleteActive && (
        <div className="absolute right-1 -top-3 w-6 h-6 flex items-center justify-center">
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); setActiveDeleteBarId(null); }}
            className="w-6 h-6 rounded-full bg-zinc-900/80 text-zinc-300 hover:bg-red-500/20 hover:text-red-300 transition-all duration-200 flex items-center justify-center text-xs shadow"
            title="Delete bar"
            aria-label="Delete bar"
          >
            ×
          </button>
        </div>
      )}

      {/* Repeat markers */}
      <RepeatMarkers 
        startRepeat={startRepeat || null}
        endRepeat={endRepeat || null}
        isPendingStart={isPendingStart}
        isPendingEnd={isPendingEnd}
      />

      {/* Repeat dropdown */}
      {isRepeatDropdownOpen && (
        <PortalDropdown 
          anchorRef={barRef as React.RefObject<HTMLElement>} 
          isOpen={isRepeatDropdownOpen} 
          onClose={() => setActiveRepeatDropdown(null)}
          width="auto"
        >
          <RepeatDropdown
            barNumber={barNumber}
            startRepeat={startRepeat}
            endRepeat={endRepeat}
            onSetRepeatStart={() => {
              onSetRepeatStart(absBarIndex);
              setActiveRepeatDropdown(null);
            }}
            onSetRepeatEnd={() => {
              onSetRepeatEnd(absBarIndex);
              setActiveRepeatDropdown(null);
            }}
            onClearRepeat={(repeatId) => {
              onClearRepeat(repeatId);
              setActiveRepeatDropdown(null);
            }}
            onCountChange={(repeatId, count) => {
              onUpdateRepeatCount(repeatId, count);
            }}
          />
        </PortalDropdown>
      )}
    </div>
  );
};

const MemoBar = React.memo(Bar, (prev, next) => {
  return (
    prev.barIdx === next.barIdx &&
    prev.barNumber === next.barNumber &&
    prev.isRowEnd === next.isRowEnd &&
    prev.activeDropdown === next.activeDropdown &&
    prev.activeDeleteBarId === next.activeDeleteBarId &&
    prev.activeRepeatDropdown === next.activeRepeatDropdown &&
    prev.mode === next.mode &&
    prev.beats.join('|') === next.beats.join('|') &&
    prev.renderLiteral === next.renderLiteral &&
    prev.onAddBar === next.onAddBar &&
    prev.pendingRepeatStart === next.pendingRepeatStart &&
    JSON.stringify(prev.section.repeats) === JSON.stringify(next.section.repeats)
  );
});

const Row: React.FC<{ 
  bars: string[][]; 
  setBarBeat: (bar: number, beat: number, tok: string) => void; 
  rowIndex: number; 
  onAddBar: () => void;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
  sectionIndex: number;
  barsBeforeRow: number;
  globalBarsBeforeSection: number; // NEW: bars across all previous sections
  lastRowIndex: number;
  lastBarIdxInLastRow: number;
  onDeleteBar: (barIdx: number) => void;
  activeDeleteBarId: string | null;
  setActiveDeleteBarId: (id: string | null) => void;
  canAddMore: boolean;
  mode: 'roman' | 'literal';
  renderLiteral: (tok: string) => React.ReactNode;
  keyMode: 'major' | 'minor';
  // Repeat props
  activeRepeatDropdown: string | null;
  setActiveRepeatDropdown: (id: string | null) => void;
  section: Section;
  onSetRepeatStart: (absBarIndex: number) => void;
  onSetRepeatEnd: (absBarIndex: number) => void;
  onClearRepeat: (repeatId: string) => void;
  onUpdateRepeatCount: (repeatId: string, count: number) => void;
  pendingRepeatStart: { sectionIndex: number; absBarIndex: number } | null;
  pendingRepeatEnd: { sectionIndex: number; absBarIndex: number } | null;
}> = ({ 
  bars, setBarBeat, rowIndex, onAddBar, activeDropdown, setActiveDropdown, 
  sectionIndex, barsBeforeRow, globalBarsBeforeSection, lastRowIndex, lastBarIdxInLastRow, onDeleteBar, 
  activeDeleteBarId, setActiveDeleteBarId, canAddMore, mode, renderLiteral, keyMode,
  // Repeat props
  activeRepeatDropdown, setActiveRepeatDropdown, section, onSetRepeatStart, 
  onSetRepeatEnd, onClearRepeat, onUpdateRepeatCount, pendingRepeatStart, pendingRepeatEnd
}) => {
  return (
    <div className="grid grid-cols-4 gap-0 py-4">
      {bars.map((beats, barIdx) => {
        const barNumber = globalBarsBeforeSection + barsBeforeRow + barIdx + 1; // FIXED: continuous counting
        const isLastBarInSection = rowIndex === lastRowIndex && barIdx === lastBarIdxInLastRow;
        const isRowEnd = barIdx === bars.length - 1;
        
        // Only show add button on the very last bar of the entire section
        const showAddButton = isLastBarInSection && canAddMore;

        return (
          <MemoBar 
            key={barIdx} 
            beats={beats} 
            setBeat={(i, t) => setBarBeat(barIdx, i, t)}
            barIdx={barIdx}
            barNumber={barNumber}
            onAddBar={showAddButton ? onAddBar : undefined}
            activeDropdown={activeDropdown}
            setActiveDropdown={setActiveDropdown}
            sectionIndex={sectionIndex}
            rowIndex={rowIndex}
            canDelete={true}
            onDelete={() => onDeleteBar(barIdx)}
            isRowEnd={isRowEnd}
            activeDeleteBarId={activeDeleteBarId}
            setActiveDeleteBarId={setActiveDeleteBarId}
            mode={mode}
            renderLiteral={renderLiteral}
            keyMode={keyMode}
            // Repeat props
            activeRepeatDropdown={activeRepeatDropdown}
            setActiveRepeatDropdown={setActiveRepeatDropdown}
            section={section}
            onSetRepeatStart={onSetRepeatStart}
            onSetRepeatEnd={onSetRepeatEnd}
            onClearRepeat={onClearRepeat}
            onUpdateRepeatCount={onUpdateRepeatCount}
            pendingRepeatStart={pendingRepeatStart}
            pendingRepeatEnd={pendingRepeatEnd}
          />
        );
      })}
    </div>
  );
};

const MemoRow = React.memo(Row, (prev, next) => {
  return (
  prev.rowIndex === next.rowIndex &&
  prev.sectionIndex === next.sectionIndex &&
  prev.bars === next.bars &&
    prev.activeDropdown === next.activeDropdown &&
    prev.activeDeleteBarId === next.activeDeleteBarId &&
    prev.activeRepeatDropdown === next.activeRepeatDropdown &&
    prev.mode === next.mode &&
    prev.keyMode === next.keyMode &&
    prev.barsBeforeRow === next.barsBeforeRow &&
    prev.lastRowIndex === next.lastRowIndex &&
    prev.lastBarIdxInLastRow === next.lastBarIdxInLastRow &&
    prev.renderLiteral === next.renderLiteral &&
    prev.pendingRepeatStart === next.pendingRepeatStart &&
    JSON.stringify(prev.section.repeats) === JSON.stringify(next.section.repeats)
  )
})

// ---------- Header ----------
const Header: React.FC<{
  keyState: Key; 
  setKeyState: (k: Key) => void; 
  onTranspose: (n: number) => void; 
  mode: 'roman' | 'literal'; 
  setMode: (m: 'roman' | 'literal') => void;
  title: string;
  setTitle: (t: string) => void;
  artist: string;
  setArtist: (a: string) => void;
  onToggleMajorMinor: (isMajor: boolean) => void;
}> = ({keyState, setKeyState, onTranspose, mode, setMode, title, setTitle, artist, setArtist, onToggleMajorMinor}) => {
  const [useSharp, setUseSharp] = useState(true);
  const [isKeyDropdownOpen, setIsKeyDropdownOpen] = useState(false);
  const keyBtnRef = useRef<HTMLButtonElement | null>(null);
  
  // Musical theory: Major keys with their enharmonic equivalents
  const majorKeysSharp = ["C", "G", "D", "A", "E", "B", "F#", "C#"];
  const majorKeysFlat = ["C", "F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"];
  
  // Musical theory: Minor keys with their enharmonic equivalents  
  const minorKeysSharp = ["A", "E", "B", "F#", "C#", "G#", "D#", "A#"];
  const minorKeysFlat = ["A", "D", "G", "C", "F", "Bb", "Eb", "Ab"];
  
  // Get current key list based on mode and sharp/flat preference
  const getCurrentKeys = () => {
    if (keyState.mode === 'major') {
      return useSharp ? majorKeysSharp : majorKeysFlat;
    } else {
      return useSharp ? minorKeysSharp : minorKeysFlat;
    }
  };
  
  // Convert between enharmonic equivalents
  const getEnharmonicEquivalent = (tonic: string, toSharp: boolean) => {
    const sharpToFlat: Record<string, string> = {
      'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb'
    };
    const flatToSharp: Record<string, string> = {
      'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'
    };
    
    if (toSharp && flatToSharp[tonic]) return flatToSharp[tonic];
    if (!toSharp && sharpToFlat[tonic]) return sharpToFlat[tonic];
    return tonic;
  };
  
  // Handle sharp/flat toggle
  const handleSharpFlatToggle = () => {
    const newUseSharp = !useSharp;
    setUseSharp(newUseSharp);
    
    // Convert current key to the new notation
    const newTonic = getEnharmonicEquivalent(keyState.tonic, newUseSharp);
    setKeyState({ ...keyState, tonic: newTonic });
  };
  
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800/70 bg-gradient-to-br from-zinc-950/95 via-zinc-900/95 to-zinc-950/95 backdrop-blur-xl shadow-2xl">
      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex flex-col gap-6">
          
          {/* Top Row: Song Information & Centered Key Controls */}
          <div className="flex items-start justify-between">
            
            {/* Left: Song Information */}
            <div className="flex items-start gap-6 flex-1">
              <div className="w-3 h-20 bg-gradient-to-b from-violet-500 to-purple-600 rounded-full flex-shrink-0" />
              
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Title</label>
                  <input 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="bg-transparent text-3xl font-bold text-zinc-100 border-none outline-none placeholder-zinc-500 focus:text-violet-300 transition-colors leading-tight"
                    placeholder="Song Title"
                  />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Artist</label>
                  <input 
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    className="bg-transparent text-xl text-zinc-300 border-none outline-none placeholder-zinc-500 focus:text-violet-300 transition-colors leading-relaxed"
                    placeholder="Artist Name"
                  />
                </div>
              </div>
            </div>
            
            {/* Center: Key & Mode Controls */}
            <div className="flex flex-col items-center gap-4 flex-1">
              
              {/* Key Controls */}
              <div className="flex flex-col gap-3 items-center">
                <span className="text-sm font-medium text-zinc-400">Key</span>
                
                {/* Sharp/Flat Toggle */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSharpFlatToggle}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                      useSharp 
                        ? 'bg-violet-600 text-white shadow-sm' 
                        : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                    }`}
                  >
                    ♯
                  </button>
                  <button
                    onClick={handleSharpFlatToggle}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                      !useSharp 
                        ? 'bg-violet-600 text-white shadow-sm' 
                        : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                    }`}
                  >
                    ♭
                  </button>
                </div>
                
                {/* Key Selection with Transpose */}
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => onTranspose(-1)}
                    className="w-8 h-8 rounded-lg border border-zinc-700/70 bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 hover:bg-zinc-700/80 transition-all duration-200 flex items-center justify-center text-sm font-bold"
                    aria-label="Transpose down"
                  >
                    −
                  </button>
                  
                  {/* Custom Key Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      ref={keyBtnRef}
                      onClick={() => setIsKeyDropdownOpen(!isKeyDropdownOpen)}
                      className="bg-gradient-to-r from-zinc-800 to-zinc-900 border border-zinc-700/70 rounded-xl px-4 py-2 text-zinc-100 font-medium shadow-lg hover:border-zinc-600/80 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20 transition-all duration-200 flex items-center justify-between text-sm min-w-[80px]"
                      aria-haspopup="listbox"
                      aria-expanded={isKeyDropdownOpen}
                    >
                      <span>{keyState.tonic} {keyState.mode}</span>
                      <svg className={`w-3 h-3 ml-2 transition-transform ${isKeyDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    <PortalDropdown anchorRef={keyBtnRef as React.RefObject<HTMLElement>} isOpen={isKeyDropdownOpen} onClose={() => setIsKeyDropdownOpen(false)} width="auto">
                      <div className="rounded-xl bg-zinc-900/95 border border-zinc-700/60 shadow-2xl backdrop-blur p-1 animate-in fade-in-0 zoom-in-95 duration-200">
                        <div role="listbox" aria-label="Key selection">
                          {getCurrentKeys().map((key) => (
                            <button
                              key={key}
                              onMouseDown={(e) => { 
                                e.preventDefault(); 
                                setKeyState({ ...keyState, tonic: key }); 
                                setIsKeyDropdownOpen(false); 
                              }}
                              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${key === keyState.tonic ? 'bg-zinc-800/70 text-zinc-100' : 'text-zinc-300 hover:bg-violet-500/20 hover:text-violet-200'}`}
                            >
                              {key} {keyState.mode}
                            </button>
                          ))}
                        </div>
                      </div>
                    </PortalDropdown>
                  </div>
                  
                  <button 
                    onClick={() => onTranspose(1)}
                    className="w-8 h-8 rounded-lg border border-zinc-700/70 bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 hover:bg-zinc-700/80 transition-all duration-200 flex items-center justify-center text-sm font-bold"
                    aria-label="Transpose up"
                  >
                    +
                  </button>
                </div>
              </div>
              
              {/* Mode Toggle */}
              <div className="flex flex-col gap-2 items-center">
                <span className="text-sm font-medium text-zinc-400">Mode</span>
                <MajorMinorToggle 
                  isMajor={keyState.mode === 'major'} 
                  onChange={onToggleMajorMinor} 
                />
              </div>
              
            </div>
            
            {/* Right: Spacer for balance */}
            <div className="flex-1"></div>
          </div>
          
          {/* Bottom Row: View Toggle */}
          <div className="flex justify-end">
            <GradientToggle mode={mode} onClick={() => setMode(mode === 'roman' ? 'literal' : 'roman')} />
          </div>
        </div>
      </div>
    </header>
  );
};

// ---------- Per-section grid ----------
const SectionGrid: React.FC<{
  sec: Section;
  si: number;
  setSectionLabel: (si: number, v: string) => void;
  addBarToSection: (si: number) => void;
  setBeat: (row: number, bar: number, beat: number, tok: string) => void;
  deleteSection: (si: number) => void;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
  deleteBarFromSection: (si: number, ri: number, bi: number) => void;
  activeDeleteBarId: string | null;
  setActiveDeleteBarId: (id: string | null) => void;
  mode: 'roman' | 'literal';
  renderLiteral: (tok: string) => React.ReactNode;
  barsBeforeRow: (sec: Section, ri: number) => number;
  lastRowIndex: (sec: Section) => number;
  lastBarIdxInLastRow: (sec: Section) => number;
  keyMode: 'major' | 'minor';
  globalBarsBeforeSection: number; // NEW: bars across all previous sections
  // Repeat props
  activeRepeatDropdown: string | null;
  setActiveRepeatDropdown: (id: string | null) => void;
  onSetRepeatStart: (absBarIndex: number) => void;
  onSetRepeatEnd: (absBarIndex: number) => void;
  onClearRepeat: (repeatId: string) => void;
  onUpdateRepeatCount: (repeatId: string, count: number) => void;
  pendingRepeatStart: { sectionIndex: number; absBarIndex: number } | null;
  pendingRepeatEnd: { sectionIndex: number; absBarIndex: number } | null;
}> = ({ 
  sec, si, setSectionLabel, addBarToSection, setBeat, deleteSection, activeDropdown, setActiveDropdown, 
  deleteBarFromSection, activeDeleteBarId, setActiveDeleteBarId, mode, renderLiteral, barsBeforeRow, 
  lastRowIndex, lastBarIdxInLastRow, keyMode, globalBarsBeforeSection,
  // Repeat props
  activeRepeatDropdown, setActiveRepeatDropdown, onSetRepeatStart, onSetRepeatEnd, 
  onClearRepeat, onUpdateRepeatCount, pendingRepeatStart, pendingRepeatEnd
}) => {
  const rowsCount = sec.rows.length || 1;
  const totalBars = sec.rows.reduce((n, r) => n + r.length, 0);
  const canAddMore = totalBars < 40;
  const [secMenuOpen, setSecMenuOpen] = useState(false);
  const secMenuRef = useRef<HTMLDivElement | null>(null);
  const secBtnRef = useRef<HTMLButtonElement | null>(null);
  const sectionLabels = [
    'Intro','Verse','Pre-Chorus','Chorus','Bridge','Solo','Outro','Interlude'
  ];
  
  // Global listeners handled by PortalDropdown
  
  return (
    <div className="group relative">
  <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[240px_1fr] gap-6">
        {/* Left section panel spans all rows */}
        <div className="flex flex-col justify-start pt-2 relative" style={{ gridRow: `1 / span ${rowsCount}` }}>
          {/* Delete section button - absolutely positioned at top right */}
          {si > 0 && (
            <button
              onClick={() => deleteSection(si)}
              className="absolute -top-3 right-0 opacity-0 group-hover:opacity-60 hover:opacity-100 text-zinc-500 hover:text-red-400 transition-all duration-200 text-sm z-10"
              title="Delete section"
            >
              ×
            </button>
          )}
          
          <div className="space-y-2">
            {/* Section dropdown button - aligned with musical staff */}
            <div className="relative" ref={secMenuRef}>
              <button
                type="button"
                ref={secBtnRef}
                onClick={() => setSecMenuOpen((v) => !v)}
                className="w-full bg-gradient-to-r from-zinc-800 to-zinc-900 border border-zinc-700/70 rounded-lg px-3 py-2 text-zinc-100 font-medium shadow-lg hover:border-zinc-600/80 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20 transition-all duration-200 flex items-center justify-between h-10"
                aria-haspopup="listbox"
                aria-expanded={secMenuOpen}
              >
                <span className="text-sm">{sec.label}</span>
                <svg className={`w-3 h-3 transition-transform ${secMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                </button>
              <PortalDropdown anchorRef={secBtnRef as React.RefObject<HTMLElement>} isOpen={secMenuOpen} onClose={() => setSecMenuOpen(false)} width="auto">
                <div className="rounded-xl bg-zinc-900/95 border border-zinc-700/60 shadow-2xl backdrop-blur p-1 animate-in fade-in-0 zoom-in-95 duration-200">
                  <div role="listbox" aria-label="Section labels">
                    {sectionLabels.map((label) => (
                      <button
                        key={label}
                        onMouseDown={(e) => { e.preventDefault(); setSectionLabel(si, label); setSecMenuOpen(false); }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${label===sec.label ? 'bg-zinc-800/70 text-zinc-100' : 'text-zinc-300 hover:bg-violet-500/20 hover:text-violet-200'}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </PortalDropdown>
            </div>
            
            {/* Bar controls - moved closer */}
            <div className="space-y-2">              
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  {/* Minus button (remove last bar) */}
                  <button
                    type="button"
                    onClick={() => {
                      const lastRowIndex = sec.rows.length - 1;
                      if (lastRowIndex < 0) return;
                      const lastBarIdxInLastRow = sec.rows[lastRowIndex].length - 1;
                      if (lastBarIdxInLastRow < 0) return;
                      deleteBarFromSection(si, lastRowIndex, lastBarIdxInLastRow);
                    }}
                    disabled={totalBars <= 1}
                    className="inline-flex items-center justify-center rounded text-sm text-zinc-500 hover:text-zinc-300 disabled:opacity-30 disabled:cursor-not-allowed px-1"
                    title="Remove bar"
                    aria-label="Remove bar"
                  >
                    −
                  </button>

                  <span className="text-sm text-zinc-500 font-mono align-baseline">{totalBars} bars</span>

                  {/* Plus button (add bar) */}
                  <button
                    type="button"
                    onClick={() => addBarToSection(si)}
                    disabled={!canAddMore}
                    className="inline-flex items-center justify-center rounded text-sm text-zinc-500 hover:text-zinc-300 disabled:opacity-30 disabled:cursor-not-allowed px-1"
                    title="Add bar"
                    aria-label="Add bar"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - rows of 4 bars each */}
        <div className="space-y-4 min-w-0">
          {sec.rows.map((bars, ri) => {
            const before = barsBeforeRow(sec, ri);
            const lri = lastRowIndex(sec);
            const lastBarIdx = lastBarIdxInLastRow(sec); // 0..3
            return (
              <MemoRow 
                key={ri} 
                bars={bars} 
                rowIndex={ri} 
                setBarBeat={(bar, beat, t) => setBeat(ri, bar, beat, t)}
                onAddBar={() => addBarToSection(si)}
                activeDropdown={activeDropdown}
                setActiveDropdown={setActiveDropdown}
                sectionIndex={si}
                barsBeforeRow={before}
                globalBarsBeforeSection={globalBarsBeforeSection}
                lastRowIndex={lri}
                lastBarIdxInLastRow={lastBarIdx}
                onDeleteBar={(barIdx) => deleteBarFromSection(si, ri, barIdx)}
                activeDeleteBarId={activeDeleteBarId}
                setActiveDeleteBarId={setActiveDeleteBarId}
                canAddMore={canAddMore}
                mode={mode}
                renderLiteral={renderLiteral}
                keyMode={keyMode}
                // Repeat props
                activeRepeatDropdown={activeRepeatDropdown}
                setActiveRepeatDropdown={setActiveRepeatDropdown}
                section={sec}
                onSetRepeatStart={onSetRepeatStart}
                onSetRepeatEnd={onSetRepeatEnd}
                onClearRepeat={onClearRepeat}
                onUpdateRepeatCount={onUpdateRepeatCount}
                pendingRepeatStart={pendingRepeatStart}
                pendingRepeatEnd={pendingRepeatEnd}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---------- Main App ----------
export default function App() {
  const [mode, setMode] = useState<'roman' | 'literal'>('roman');
  const [keyState, setKeyState] = useState<Key>({ tonic: 'C', mode: 'major' });
  const [sections, setSections] = useState<Section[]>(initialSections);
  const [title, setTitle] = useState('My Song');
  const [artist, setArtist] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null); // Global dropdown state
  const [activeDeleteBarId, setActiveDeleteBarId] = useState<string | null>(null); // Show bar delete only when clicked
  const [activeRepeatDropdown, setActiveRepeatDropdown] = useState<string | null>(null); // Repeat dropdown state

  // Functions defined first
  const transpose = (n: number) => setKeyState(k => ({...k, tonic: transposeTonic(k.tonic, n)}));
  
  // Major/Minor transformation function
  const toggleMajorMinor = (isMajor: boolean) => {
    const newMode = isMajor ? 'major' : 'minor';
    
    // Update key state
    setKeyState(k => ({...k, mode: newMode}));
    
    // Transform all chords in all sections
    setSections(prevSections => 
      prevSections.map(section => ({
        ...section,
        rows: section.rows.map(row =>
          row.map(bar =>
            bar.map(beat => {
              if (!beat) return beat;
              return isMajor ? transformChordToMajor(beat) : transformChordToMinor(beat);
            })
          )
        )
      }))
    );
  };

  const { addBarToSection, deleteBarFromSection, setBeat, barsBeforeRow, lastRowIndex, lastBarIdxInLastRow } = useProgressionGrid(sections, setSections);

  // Repeat functionality
  const { 
    pendingRepeatStart, 
    pendingRepeatEnd,
    setRepeatStart, 
    setRepeatEnd, 
    clearRepeat, 
    updateCount
  } = useRepeats(sections, setSections);

  const setSectionLabel = (sectionIndex: number, value: string) => {
    setSections(prev => prev.map((s, si) => si !== sectionIndex ? s : ({...s, label: value})));
  };

  const deleteSection = (sectionIndex: number) => {
    if (sections.length <= 1) return; // Don't delete the last section
    setSections(prev => prev.filter((_, si) => si !== sectionIndex));
  };

  const addSection = () => {
    const newSection = {
      label: 'New Section',
      rows: [[emptyBar(), emptyBar(), emptyBar(), emptyBar()]]
    };
    setSections(prev => [...prev, newSection]);
  };

  // Load data from localStorage on mount
  useEffect(() => {
    const savedSong = loadFromLocalStorage<SongData | null>('chord-notebook-song', null);
    if (savedSong) {
      setTitle(savedSong.title || 'My Song');
      setArtist(savedSong.artist || '');
      setKeyState(savedSong.keyState || { tonic: 'C', mode: 'major' });
      setSections(savedSong.sections || initialSections);
    }
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    const songData = { title, artist, keyState, sections };
    saveToLocalStorage('chord-notebook-song', songData);
  }, [title, artist, keyState, sections]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onTransposeUp: () => transpose(1),
    onTransposeDown: () => transpose(-1),
    onToggleMode: () => setMode(mode === 'roman' ? 'literal' : 'roman'),
    onAddSection: addSection,
  });

  const viewSections = useMemo(() => {
    if (mode === 'roman') return sections;
    // Keep same shape but map beats to literal strings for display only
    return sections.map(sec => ({
      label: sec.label,
      repeats: sec.repeats, // Preserve repeat data
      rows: sec.rows.map(row =>
        row.map(bar =>
          bar.map(ch => ch ? ch : '') // keep raw; we render literal per-beat below
        )
      )
    }));
  }, [sections, mode]);

  const renderLiteralBeat = useCallback((tok: string) => literalFromRoman(tok, keyState), [keyState]);

  return (
  <div className="min-h-screen h-auto bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-zinc-100" style={{minHeight: '100vh', background: 'linear-gradient(135deg, #0c0a09 0%, #18181b 25%, #09090b 50%, #18181b 75%, #0c0a09 100%)', backgroundAttachment: 'fixed'}} onClick={() => setActiveDeleteBarId(null)}>
      <Header 
        keyState={keyState} 
        setKeyState={setKeyState} 
        onTranspose={transpose} 
        mode={mode} 
        setMode={setMode}
        title={title}
        setTitle={setTitle}
        artist={artist}
        setArtist={setArtist}
        onToggleMajorMinor={toggleMajorMinor}
      />
      
  <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="sr-only">Chord Notebook</h1>
        <div className="space-y-12">
          {viewSections.map((sec, si) => {
            // Calculate total bars in all previous sections for continuous numbering
            const globalBarsBeforeSection = viewSections
              .slice(0, si)
              .reduce((total, prevSec) => total + prevSec.rows.reduce((bars, row) => bars + row.length, 0), 0);
            
            return (
              <SectionGrid
                key={si}
                sec={sec}
                si={si}
                setSectionLabel={setSectionLabel}
                addBarToSection={addBarToSection}
                setBeat={(row, bar, beat, tok) => setBeat(si, row, bar, beat, tok)}
                deleteSection={deleteSection}
                activeDropdown={activeDropdown}
                setActiveDropdown={setActiveDropdown}
                deleteBarFromSection={deleteBarFromSection}
                activeDeleteBarId={activeDeleteBarId}
                setActiveDeleteBarId={setActiveDeleteBarId}
                mode={mode}
                renderLiteral={renderLiteralBeat}
                barsBeforeRow={barsBeforeRow}
                lastRowIndex={lastRowIndex}
                lastBarIdxInLastRow={lastBarIdxInLastRow}
                keyMode={keyState.mode}
                globalBarsBeforeSection={globalBarsBeforeSection}
                // Repeat props
                activeRepeatDropdown={activeRepeatDropdown}
                setActiveRepeatDropdown={setActiveRepeatDropdown}
              onSetRepeatStart={(absBarIndex) => setRepeatStart(si, absBarIndex)}
              onSetRepeatEnd={(absBarIndex) => setRepeatEnd(si, absBarIndex)}
              onClearRepeat={(repeatId) => clearRepeat(si, repeatId)}
              onUpdateRepeatCount={(repeatId, count) => updateCount(si, repeatId, count)}
              pendingRepeatStart={pendingRepeatStart}
              pendingRepeatEnd={pendingRepeatEnd}
            />
          );
        })}          {/* Add Section Button */}
          <div className="flex justify-start">
            <button
              onClick={addSection}
              className="text-zinc-500 hover:text-violet-400 transition-colors duration-200 text-sm"
            >
              + Add Section
            </button>
          </div>
        </div>
      </main>
      
  <footer className="mx-auto max-w-7xl px-6 pb-10">
        
        {/* Keyboard shortcuts help */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-4 rounded-2xl bg-zinc-900/50 px-6 py-3 text-sm text-zinc-400 backdrop-blur">
            <span>💡 <strong>Shortcuts:</strong></span>
            <span>Ctrl+↑/↓ Transpose</span>
            <span>Ctrl+T Toggle Mode</span>
            <span>Ctrl+N New Section</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
