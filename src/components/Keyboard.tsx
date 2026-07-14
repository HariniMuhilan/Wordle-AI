import React, { useEffect } from 'react';
import { LetterStatus } from '../utils/game-helpers';

interface KeyboardProps {
  onChar: (value: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  guesses: string[];
  statuses: LetterStatus[][];
}

const KEYS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['ENTER', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'DELETE'],
];

export default function Keyboard({
  onChar,
  onDelete,
  onEnter,
  guesses,
  statuses,
}: KeyboardProps) {
  // Map characters to their best status (green > yellow > grey)
  const charStatuses: Record<string, LetterStatus> = {};

  for (let i = 0; i < guesses.length; i++) {
    const guess = guesses[i];
    const rowStatuses = statuses[i];
    for (let j = 0; j < guess.length; j++) {
      const char = guess[j];
      const status = rowStatuses[j];
      
      const currentBest = charStatuses[char];
      if (!currentBest) {
        charStatuses[char] = status;
      } else if (currentBest === 'grey' && (status === 'yellow' || status === 'green')) {
        charStatuses[char] = status;
      } else if (currentBest === 'yellow' && status === 'green') {
        charStatuses[char] = status;
      }
    }
  }

  // Handle physical keypress events in browser
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'enter') {
        onEnter();
      } else if (key === 'backspace') {
        onDelete();
      } else if (/^[a-z]$/.test(key)) {
        onChar(key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onChar, onDelete, onEnter]);

  const getKeyStyle = (key: string) => {
    const status = charStatuses[key];
    let baseStyle = 'flex-1 h-11 sm:h-13 flex items-center justify-center rounded-xl text-xs sm:text-sm font-bold uppercase select-none transition-all duration-100 active:scale-[0.93] cursor-pointer ';

    if (key === 'ENTER' || key === 'DELETE') {
      baseStyle += 'bg-gradient-to-br from-indigo-600 to-violet-700 text-white hover:brightness-110 border border-indigo-500/20 shadow-[0_0_8px_rgba(99,102,241,0.25)] text-[9px] min-[375px]:text-xs px-2.5 ';
    } else {
      if (status === 'green') {
        baseStyle += 'bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 font-black shadow-[0_0_8px_rgba(16,185,129,0.3)]';
      } else if (status === 'yellow') {
        baseStyle += 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-black shadow-[0_0_8px_rgba(245,158,11,0.3)]';
      } else if (status === 'grey') {
        baseStyle += 'bg-[#120e24] text-slate-600 border border-white/[0.01] opacity-60';
      } else {
        baseStyle += 'bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/[0.03]';
      }
    }
    return baseStyle;
  };

  const handleKeyClick = (key: string) => {
    if (key === 'ENTER') {
      onEnter();
    } else if (key === 'DELETE') {
      onDelete();
    } else {
      onChar(key);
    }
  };

  return (
    <div className="w-full max-w-[500px] mx-auto px-1 select-none">
      {KEYS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex justify-center gap-1 min-[375px]:gap-1.5 my-1 min-[375px]:my-1.5 touch-manipulation">
          {row.map((key) => (
            <button
              type="button"
              key={key}
              onClick={() => handleKeyClick(key)}
              className={getKeyStyle(key)}
            >
              {key === 'DELETE' ? (
                // Clean backspace SVG
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75L14.25 12m0 0l2.25 2.25M14.25 12l2.25-2.25M14.25 12L12 14.25m-2.58 4.92l-6.375-6.375a1.125 1.125 0 010-1.59L9.42 4.83c.211-.211.498-.33.796-.33H19.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-9.284c-.298 0-.585-.119-.796-.33z" />
                </svg>
              ) : (
                key
              )}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
