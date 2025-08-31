import React, { useMemo, useRef, useState, useEffect } from 'react';
import { renderToken } from '../../features/theory/api';

type Props = {
  onChoose: (token: string, shouldClose?: boolean) => void;
  selected?: string;
  mode?: 'major' | 'minor';
};

const PAGES = ['Basics', 'Extensions', 'Borrowed/Secondary', 'Custom'] as const;

type PageIndex = 0 | 1 | 2 | 3;

// Musical extensions map - source of truth for suggested extensions
const EXTENSIONS_MAP = {
  "major": {
    "I": ["maj7", "6", "add9", "maj9", "maj13", "sus2", "sus4"],
    "ii": ["7", "9", "11", "13", "sus4"],
    "iii": ["7", "9", "11", "add13"],
    "IV": ["maj7", "6", "add9", "maj9", "maj13", "#11", "sus2", "sus4"],
    "V": ["7", "9", "13", "sus4", "7b9", "7#9", "7b13"],
    "vi": ["7", "9", "11", "13", "add9", "sus4"],
    "vii°": ["ø7", "°7", "ø9"]
  },
  "minor": {
    "i": ["7", "9", "11", "13", "add9", "maj7", "maj9", "sus4"],
    "ii°": ["ø7", "ø9"],
    "III": ["maj7", "6", "add9", "maj9", "maj13", "sus2"],
    "iv": ["7", "9", "11", "13", "sus4"],
    "V": ["7", "9", "13", "sus4", "7b9", "7#9", "7b13"],
    "v": ["7", "9", "11"],
    "VI": ["maj7", "6", "add9", "maj9", "maj13", "#11", "sus2"],
    "VII": ["7", "9", "13", "sus4"]
  }
} as const;

// Utility function to get suggested extensions for a given chord and mode
const getSuggestedExtensions = (roman: string, mode: 'major' | 'minor'): readonly string[] => {
  return EXTENSIONS_MAP[mode][roman as keyof typeof EXTENSIONS_MAP[typeof mode]] || [];
};

// Dynamic basic groups based on mode
const getBasicGroups = (mode: 'major' | 'minor') => {
  if (mode === 'minor') {
    // Minor key functional harmony following proper theory:
    // - V (major) for strong dominant function (raised 7th from harmonic minor)
    // - vii° for leading tone diminished (also from harmonic minor)
    // - VII (subtonic) as common modal chord in minor
    // - v (natural minor dominant) for softer, modal sound
    return [
      { title: 'Tonic', tokens: ['i', 'III', 'VI'] },
      { title: 'Subdominant', tokens: ['ii°', 'iv'] },
      { title: 'Dominant', tokens: ['V', 'vii°'] },
      { title: 'Modal/Common', tokens: ['VII', 'v'] },
    ] as const;
  } else {
    return [
      { title: 'Tonic', tokens: ['I', 'iii', 'vi'] },
      { title: 'Subdominant', tokens: ['ii', 'IV'] },
      { title: 'Dominant', tokens: ['V', 'vii°'] },
    ] as const;
  }
};

// Pure extension list - no base degrees
const EXTENSIONS: readonly string[] = [
  '7', '9', '11', '13', '6', 'maj7', 'm7', 'dim7', 'm7b5', 'add9', 'maj9', 'm9', 'sus2', 'sus4', '7b9', '7#9', '7#11'
] as const;

const BORROWED_SECONDARY: readonly string[] = ['bII','bIII','bVI','bVII','V/ii','V/vi','V/V'] as const;

// Dynamic chord choices based on mode
const getBaseChoices = (mode: 'major' | 'minor') => {
  if (mode === 'minor') {
    return ['i','ii°','III','iv','v','VI','VII','V','vii°'] as const;
  } else {
    return ['I','ii','iii','IV','V','vi','vii°','viiø'] as const;
  }
};

const getTargetChoices = (mode: 'major' | 'minor') => {
  if (mode === 'minor') {
    return ['i','ii°','III','iv','v','VI','VII','V','vii°'] as const;
  } else {
    return ['I','ii','iii','IV','V','vi','vii'] as const;
  }
};

const ACCS: Array<{k:'b'|'#'|''; label:string}> = [
  { k: '', label: '♮' },
  { k: 'b', label: '♭' },
  { k: '#', label: '♯' },
];

export default function ChordPicker({ onChoose, selected, mode = 'major' }: Props) {
  const [page, setPage] = useState<PageIndex>(0);
  const [ext, setExt] = useState<string>('');
  
  // Get dynamic choices based on mode
  const baseChoices = getBaseChoices(mode);
  const targetChoices = getTargetChoices(mode);
  
  const [baseRoman, setBaseRoman] = useState<typeof baseChoices[number]>(mode === 'minor' ? 'i' : 'I');
  const [baseAcc, setBaseAcc] = useState<''|'b'|'#'>('');
  const [slashTarget, setSlashTarget] = useState<'' | typeof targetChoices[number]>(mode === 'minor' ? 'V' : 'V');
  const [slashAcc, setSlashAcc] = useState<''|'b'|'#'>('');
  const [current, setCurrent] = useState<string>(selected ?? '');
  
  // Get basic groups based on current mode
  const basicGroups = getBasicGroups(mode);

  // Reset selections when mode changes
  useEffect(() => {
    setBaseRoman(mode === 'minor' ? 'i' : 'I');
    setBaseAcc('');
    setSlashTarget('V');
    setSlashAcc('');
  }, [mode]);

  const preview = useMemo(() => {
    const tok = `${baseAcc}${baseRoman}${ext ? `^${ext}` : ''}${slashTarget ? `/${slashAcc}${slashTarget}` : ''}`;
    return tok;
  }, [baseAcc, baseRoman, ext, slashAcc, slashTarget]);

  // Simple swipe navigation
  const swipeRef = useRef<HTMLDivElement | null>(null);
  const startX = useRef<number | null>(null);
  const onPointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    // Only handle swipe on the container, not on interactive elements
    if (e.target !== e.currentTarget && (e.target as Element).closest('button, input')) {
      return;
    }
    startX.current = e.clientX;
  };
  const onPointerUp: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (startX.current == null) return;
    // Only handle swipe on the container, not on interactive elements
    if (e.target !== e.currentTarget && (e.target as Element).closest('button, input')) {
      startX.current = null;
      return;
    }
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 48) {
      setPage((p) => (dx < 0 ? (p === 3 ? 3 : ((p + 1) as PageIndex)) : (p === 0 ? 0 : ((p - 1) as PageIndex))));
    }
    startX.current = null;
  };

  const Tab = ({ idx, label }: { idx: PageIndex; label: string }) => {
    return (
      <button
        role="tab"
        aria-selected={page === idx}
        data-testid={`tab-${label.toLowerCase().replace(/[^a-z]+/g,'-')}`}
        id={`tab-${idx}`}
        aria-controls={`tabpanel-${idx}`}
        onClick={() => requestAnimationFrame(() => setPage(idx))}
        {...(idx === 0 ? { autoFocus: true } : {})}
        className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all duration-200 whitespace-nowrap ${
          page === idx
            ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white'
            : 'text-zinc-400 hover:text-white hover:bg-zinc-700/50'
        }`}
      >
        {label}
      </button>
    );
  };

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <div className="px-3 py-1 text-xs font-semibold text-zinc-400 uppercase tracking-wider">{children}</div>
  );

  const TokenButton = ({ tok, isExtension = false }: { tok: string; isExtension?: boolean }) => {
    const handleSelect = (e: React.MouseEvent) => {
      e.preventDefault();
      if (isExtension) {
        // Extensions: combine with current base or default to 'I' and apply immediately
        const base = selected?.split('^')[0] || current?.split('^')[0] || 'I';
        const finalToken = `${base}^${tok}`;
        setCurrent(finalToken);
        onChoose(finalToken, true); // Close dropdown when selecting extension
      } else {
        // Basic chords: just select, keep dropdown open
        setCurrent(tok);
        onChoose(tok, false); // Don't auto-close for basic chords
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isExtension) {
          const base = selected?.split('^')[0] || current?.split('^')[0] || 'I';
          const finalToken = `${base}^${tok}`;
          setCurrent(finalToken);
          onChoose(finalToken, true); // Always close on keyboard activation
        } else {
          setCurrent(tok);
          onChoose(tok, true); // Always close on keyboard activation  
        }
      }
    };

    const displayToken = isExtension ? tok : tok;
    const currentToken = isExtension ? (current?.includes('^') ? current : `I^${tok}`) : tok;
    const isSelected = isExtension ? current?.endsWith(`^${tok}`) : current === tok;
    const wasSelected = isExtension ? selected?.endsWith(`^${tok}`) : selected === tok;

    return (
      <button
        onMouseDown={handleSelect}
        onClick={handleSelect}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        data-testid="token-btn"
        data-token={currentToken}
        className={`w-12 h-12 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center ${
          isSelected
            ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg' 
            : wasSelected
            ? 'bg-gradient-to-r from-purple-600/70 to-violet-600/70 text-purple-100 shadow-md'
            : 'bg-zinc-800/50 text-zinc-300 hover:bg-zinc-700/70 hover:text-white focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900'
        }`}
      >
        <span className="[&>sup]:text-xs [&>sup]:leading-none">{renderToken(displayToken)}</span>
      </button>
    );
  };

  return (
    <div className="w-full max-w-lg select-none" ref={swipeRef} onPointerDown={onPointerDown} onPointerUp={onPointerUp} data-testid="chord-picker" data-page={page}>
      {/* Horizontal Tabs */}
      <div role="tablist" aria-label="Chord pages" className="flex gap-1 mb-4 p-1 bg-zinc-800/30 rounded-lg" data-testid="chord-tabs"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault()
            setPage((p) => {
              const next = e.key === 'ArrowRight' ? (p === 3 ? 0 : ((p + 1) as PageIndex)) : (p === 0 ? 3 : ((p - 1) as PageIndex))
              requestAnimationFrame(() => setPage(next))
              return p
            })
          }
        }}
      >
        {PAGES.map((p, i) => (
          <Tab key={p} idx={i as PageIndex} label={p} />
        ))}
      </div>

      {/* Content Area */}
      <div className="w-full">
        <div role="tabpanel" id={`tabpanel-${page}`} aria-labelledby={`tab-${page}`} className="space-y-6">{/* Updated spacing */}
        {page === 0 && (
          <div className="space-y-4">
            {basicGroups.map((g) => (
              <div key={g.title} className="space-y-2">
                <SectionTitle>{g.title}</SectionTitle>
                <div className="grid grid-cols-4 gap-2">
                  {g.tokens.map((t) => (
                    <TokenButton key={t} tok={t} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {page === 1 && (
          <div className="space-y-4">
            {/* Suggested Extensions Section */}
            {(() => {
              const baseChord = current?.split('^')[0] || selected?.split('^')[0] || '';
              const suggestedExts = getSuggestedExtensions(baseChord, mode);
              
              if (baseChord && suggestedExts.length > 0) {
                return (
                  <div className="space-y-2">
                    <SectionTitle>
                      <span data-testid="suggested-ext-title">Suggested Extensions</span>
                    </SectionTitle>
                    <div className="grid grid-cols-4 gap-2">
                      {suggestedExts.map((ext) => (
                        <TokenButton key={`suggested-${ext}`} tok={ext} isExtension={true} />
                      ))}
                    </div>
                  </div>
                );
              }
              return null;
            })()}
            
            {/* All Extensions Section */}
            <div className="space-y-2">
              <SectionTitle>
                <span data-testid="ext-title">All Extensions</span>
              </SectionTitle>
              <div className="grid grid-cols-4 gap-2">
                {(() => {
                  const baseChord = current?.split('^')[0] || selected?.split('^')[0] || '';
                  const suggestedExts = getSuggestedExtensions(baseChord, mode);
                  
                  // Filter out suggested extensions to avoid duplicates
                  const remainingExts = EXTENSIONS.filter(ext => !suggestedExts.includes(ext));
                  
                  return remainingExts.map((ext) => (
                    <TokenButton key={ext} tok={ext} isExtension={true} />
                  ));
                })()}
              </div>
            </div>
          </div>
        )}

        {page === 2 && (
          <div className="space-y-2">
            <SectionTitle>Borrowed/Secondary</SectionTitle>
            <div className="grid grid-cols-4 gap-2">
              {BORROWED_SECONDARY.map((t) => (
                <TokenButton key={t} tok={t} />
              ))}
            </div>
          </div>
        )}

        {page === 3 && (
          <div className="space-y-2">
            {/* Header with title and action buttons */}
            <div className="flex items-start justify-between gap-2">
              <SectionTitle>Custom Builder</SectionTitle>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  onMouseDown={(e)=>{e.preventDefault(); e.stopPropagation(); setExt(''); setSlashAcc(''); setSlashTarget(''); setCurrent(''); setBaseRoman('I'); setBaseAcc('');}}
                  data-testid="builder-clear"
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-700/60 hover:bg-zinc-600/80 text-zinc-300 hover:text-white transition-all duration-200"
                >
                  Reset
                </button>
                <button
                  onMouseDown={(e)=>{e.preventDefault(); e.stopPropagation(); const tok = preview || `${baseAcc}${baseRoman}`; setCurrent(tok); onChoose(tok, false);}}
                  data-testid="builder-apply"
                  className="px-3 py-1 rounded-md text-xs font-semibold bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg transition-all duration-200"
                >
                  Use Chord
                </button>
              </div>
            </div>
            
            {/* Compact Preview Section */}
            <div className="bg-gradient-to-r from-zinc-800/40 to-zinc-700/40 rounded-md border border-zinc-600/30 p-2 text-center">
              <div className="text-xs text-zinc-400 uppercase tracking-wider mb-0.5">Preview</div>
              <div className="text-base font-bold text-zinc-100" data-testid="builder-preview">
                <span className="[&>sup]:text-sm">
                  {(() => {
                    const t = preview || current || `${baseAcc}${baseRoman}`
                    const parts = t.split('^')
                    if (parts.length === 2) {
                      return <>{parts[0]}<sup>{parts[1]}</sup></>
                    }
                    return renderToken(t)
                  })()}
                </span>
              </div>
            </div>
            
            {/* Compact Builder Steps */}
            <div className="space-y-2">
              
              {/* Step 1: Base Chord */}
              <div className="bg-zinc-800/20 rounded-md p-2 border border-zinc-700/30">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="w-4 h-4 bg-emerald-500 text-white rounded-full text-xs flex items-center justify-center font-bold flex-shrink-0">1</span>
                  <span className="text-xs font-medium text-zinc-300">Base Chord</span>
                </div>
                
                {/* Roman Numerals Grid */}
                <div className="grid grid-cols-4 gap-1.5 mb-2" data-testid="base-roman">
                  {baseChoices.map((r) => (
                    <button 
                      key={r} 
                      data-testid={`base-roman-${r}`} 
                      onMouseDown={(e)=>{e.preventDefault(); e.stopPropagation(); 
                        if (baseRoman === r && baseAcc === '') {
                          setBaseRoman(mode === 'minor' ? 'i' : 'I'); 
                        } else {
                          setBaseRoman(r); setBaseAcc('');
                        }
                      }} 
                      className={`h-7 rounded-md text-xs font-semibold transition-all duration-200 flex items-center justify-center ${baseRoman===r?'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg':'bg-zinc-700/50 text-zinc-200 hover:bg-zinc-600/70 hover:text-white border border-zinc-600/30'}`}
                    >
                      <span className="[&>sup]:text-xs">{renderToken(r)}</span>
                    </button>
                  ))}
                </div>
                
                {/* Accidentals */}
                <div>
                  <div className="text-xs text-zinc-400 mb-1">Accidental</div>
                  <div className="flex gap-1.5" data-testid="base-acc">
                    {ACCS.map((a) => (
                      <button 
                        key={a.k} 
                        onMouseDown={(e)=>{e.preventDefault(); e.stopPropagation(); 
                          if (baseAcc === a.k) {
                            setBaseAcc('');
                          } else {
                            setBaseAcc(a.k);
                          }
                        }} 
                        className={`w-9 h-7 rounded-md text-xs font-semibold transition-all duration-200 flex items-center justify-center ${baseAcc===a.k?'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg':'bg-zinc-700/50 text-zinc-300 hover:bg-zinc-600/70 hover:text-white border border-zinc-600/30'}`}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 2: Extension */}
              <div className="bg-zinc-800/20 rounded-md p-2 border border-zinc-700/30">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="w-4 h-4 bg-emerald-500 text-white rounded-full text-xs flex items-center justify-center font-bold flex-shrink-0">2</span>
                  <span className="text-xs font-medium text-zinc-300">Extension</span>
                </div>
                <input
                  type="text"
                  value={ext}
                  onChange={(e) => setExt(e.target.value.replace(/\s+/g, ''))}
                  onKeyDown={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  placeholder="7, 9, maj7, sus4, add9, 13"
                  data-testid="builder-ext"
                  className="w-full h-7 rounded-md bg-zinc-700/50 border border-zinc-600/50 px-2.5 text-xs text-zinc-100 placeholder-zinc-400 outline-none focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 focus:bg-zinc-700/70 transition-all duration-200"
                />
              </div>

              {/* Step 3: Bass Note */}
              <div className="bg-zinc-800/20 rounded-md p-2 border border-zinc-700/30">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="w-4 h-4 bg-emerald-500 text-white rounded-full text-xs flex items-center justify-center font-bold flex-shrink-0">3</span>
                  <span className="text-xs font-medium text-zinc-300">Bass Note</span>
                </div>
                
                {/* Bass Notes Grid */}
                <div className="grid grid-cols-4 gap-1.5 mb-2" data-testid="slash-target">
                  {targetChoices.map((r) => (
                    <button 
                      key={r} 
                      data-testid={`slash-target-${r}`} 
                      onMouseDown={(e)=>{e.preventDefault(); e.stopPropagation(); 
                        if (slashTarget === r && slashAcc === '') {
                          setSlashTarget(''); 
                        } else {
                          setSlashTarget(r); setSlashAcc('');
                        }
                      }} 
                      className={`h-7 rounded-md text-xs font-semibold transition-all duration-200 flex items-center justify-center ${slashTarget===r?'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg':'bg-zinc-700/50 text-zinc-200 hover:bg-zinc-600/70 hover:text-white border border-zinc-600/30'}`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                
                {/* Bass Accidentals - only show when bass note is selected */}
                {slashTarget && (
                  <div>
                    <div className="text-xs text-zinc-400 mb-1">Bass accidental</div>
                    <div className="flex gap-1.5" data-testid="slash-acc">
                      {ACCS.map((a) => (
                        <button 
                          key={a.k} 
                          onMouseDown={(e)=>{e.preventDefault(); e.stopPropagation(); 
                            if (slashAcc === a.k) {
                              setSlashAcc('');
                            } else {
                              setSlashAcc(a.k);
                            }
                          }} 
                          className={`w-9 h-7 rounded-md text-xs font-semibold transition-all duration-200 flex items-center justify-center ${slashAcc===a.k?'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg':'bg-zinc-700/50 text-zinc-300 hover:bg-zinc-600/70 hover:text-white border border-zinc-600/30'}`}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
