import React from 'react';
import type { Repeat } from '../types';

interface RepeatMarkersProps {
  startRepeat: Repeat | null;
  endRepeat: Repeat | null;
  isPendingStart?: boolean;
  isPendingEnd?: boolean;
}

export const RepeatMarkers: React.FC<RepeatMarkersProps> = ({ 
  startRepeat,
  endRepeat, 
  isPendingStart = false, 
  isPendingEnd = false 
}) => {
  if (!startRepeat && !endRepeat && !isPendingStart && !isPendingEnd) return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Repeat start marker */}
      {(startRepeat || isPendingStart) && (
        <div className="absolute left-0 top-0 bottom-0 flex items-center">
          {/* Double thin lines (like traditional music notation) */}
          <div className="w-px h-full bg-zinc-400/80"></div>
          <div className="w-px h-full bg-zinc-400/80 ml-0.5"></div>
          {/* Colon (two dots) */}
          <div className="ml-1 flex flex-col justify-center gap-1.5">
            <div className="w-0.5 h-0.5 rounded-full bg-zinc-400/80"></div>
            <div className="w-0.5 h-0.5 rounded-full bg-zinc-400/80"></div>
          </div>
        </div>
      )}

      {/* Repeat end marker */}
      {(endRepeat || isPendingEnd) && (
        <div className="absolute right-0 top-0 bottom-0 flex items-center">
          {/* Colon (two dots) */}
          <div className="mr-1 flex flex-col justify-center gap-1.5">
            <div className="w-0.5 h-0.5 rounded-full bg-zinc-400/80"></div>
            <div className="w-0.5 h-0.5 rounded-full bg-zinc-400/80"></div>
          </div>
          {/* Double thin lines (like traditional music notation) */}
          <div className="w-px h-full bg-zinc-400/80 mr-0.5"></div>
          <div className="w-px h-full bg-zinc-400/80"></div>
        </div>
      )}

      {/* Count badge - closer to repeat sign and centered with the repeat symbol */}
      {endRepeat && (
        <div className="absolute -bottom-3 right-[-10px] -translate-x-1/2">
          <div className="text-zinc-400 text-[10px] font-medium leading-none">
            {endRepeat.count}×
          </div>
        </div>
      )}

      {/* Pending state indicators */}
      {isPendingStart && (
        <div className="absolute inset-0 bg-violet-500/10 rounded border border-violet-400/30 animate-pulse">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xs text-violet-400 font-medium">
            Start
          </div>
        </div>
      )}
      
      {isPendingEnd && (
        <div className="absolute inset-0 bg-orange-500/10 rounded border border-orange-400/30 animate-pulse">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xs text-orange-400 font-medium">
            End
          </div>
        </div>
      )}
    </div>
  );
};
