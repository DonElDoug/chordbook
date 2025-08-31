import React from 'react';
import type { Repeat } from '../types';

interface RepeatDropdownProps {
  barNumber: number;
  startRepeat?: Repeat | null;
  endRepeat?: Repeat | null;
  onSetRepeatStart: () => void;
  onSetRepeatEnd: () => void;
  onClearRepeat: (repeatId: string) => void;
  onCountChange: (repeatId: string, count: number) => void;
}

export const RepeatDropdown: React.FC<RepeatDropdownProps> = ({
  barNumber,
  startRepeat,
  endRepeat,
  onSetRepeatStart,
  onSetRepeatEnd,
  onClearRepeat,
  onCountChange
}) => {
  return (
    <div className="rounded-2xl bg-zinc-900/96 border border-zinc-700/60 shadow-2xl backdrop-blur-xl p-3 ring-1 ring-white/5 space-y-2 min-w-48">
      <div className="text-xs text-zinc-400 mb-2 font-medium">
        Bar {barNumber}
      </div>
      
      {/* Repeat actions */}
      <div className="space-y-1">
        {/* Always show set options (a bar can have both start and end) */}
        {!startRepeat && (
          <button
            onClick={onSetRepeatStart}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-zinc-100 hover:bg-zinc-800/60 transition-colors"
          >
            Set as Repeat Start
          </button>
        )}
        
        {!endRepeat && (
          <button
            onClick={onSetRepeatEnd}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-zinc-100 hover:bg-zinc-800/60 transition-colors"
          >
            Set as Repeat End
          </button>
        )}
        
        {/* Clear options */}
        {startRepeat && (
          <button
            onClick={() => onClearRepeat(startRepeat.id)}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-900/20 transition-colors"
          >
            Clear Repeat Start
          </button>
        )}
        
        {endRepeat && (
          <button
            onClick={() => onClearRepeat(endRepeat.id)}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-900/20 transition-colors"
          >
            Clear Repeat End
          </button>
        )}
      </div>

      {/* Count controls for end repeat */}
      {endRepeat && (
        <div className="pt-2 border-t border-zinc-700/50">
          <div className="text-xs text-zinc-400 mb-2">Repeat Count</div>
          <div className="flex items-center justify-between">
            <button
              onClick={() => onCountChange(endRepeat.id, Math.max(1, endRepeat.count - 1))}
              disabled={endRepeat.count <= 1}
              className="w-8 h-8 rounded-lg border border-zinc-700/70 bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 hover:bg-zinc-700/80 transition-all duration-200 flex items-center justify-center text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              −
            </button>
            <span className="text-zinc-200 font-mono text-sm">
              {endRepeat.count}×
            </span>
            <button
              onClick={() => onCountChange(endRepeat.id, Math.min(8, endRepeat.count + 1))}
              disabled={endRepeat.count >= 8}
              className="w-8 h-8 rounded-lg border border-zinc-700/70 bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 hover:bg-zinc-700/80 transition-all duration-200 flex items-center justify-center text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              +
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
