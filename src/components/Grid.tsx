import React from 'react';
import { LetterStatus } from '../utils/game-helpers';

interface GridProps {
  guesses: string[];
  statuses: LetterStatus[][];
  currentGuess: string;
  maxAttempts: number;
  shakeRowIndex: number | null;
  onWordClick: (word: string) => void;
}

export default function Grid({
  guesses,
  statuses,
  currentGuess,
  maxAttempts,
  shakeRowIndex,
  onWordClick,
}: GridProps) {
  const rows = Array.from({ length: maxAttempts });

  return (
    <div 
      className="grid gap-2 max-w-[280px] sm:max-w-[320px] mx-auto w-full"
      style={{ gridTemplateRows: `repeat(${maxAttempts}, minmax(0, 1fr))` }}
    >
      {rows.map((_, rowIndex) => {
        const isCurrentRow = rowIndex === guesses.length;
        const isCompletedRow = rowIndex < guesses.length;
        const guess = isCompletedRow ? guesses[rowIndex] : isCurrentRow ? currentGuess : '';
        const rowStatuses = isCompletedRow ? statuses[rowIndex] : [];
        const isShaking = shakeRowIndex === rowIndex;

        return (
          <div
            key={rowIndex}
            onClick={() => isCompletedRow && onWordClick(guess)}
            className={`grid grid-cols-5 gap-2 ${isShaking ? 'shake' : ''} ${
              isCompletedRow ? 'cursor-pointer hover:opacity-95 active:scale-[0.98] transition-transform duration-100' : ''
            }`}
            title={isCompletedRow ? "Click to view definition" : undefined}
          >
            {Array.from({ length: 5 }).map((_, colIndex) => {
              const char = guess[colIndex] || '';
              const status = rowStatuses[colIndex];

              // Styling details based on letter state
              let tileClass = 'w-full aspect-square flex items-center justify-center text-xl sm:text-2xl font-black uppercase rounded-xl border-2 transition-all duration-300 select-none ';
              let tileStyle: React.CSSProperties = {};

              if (isCompletedRow) {
                // Completed row animation delay
                tileStyle.animationDelay = `${colIndex * 120}ms`;
                tileClass += 'tile-flip ';

                if (status === 'green') {
                  tileClass += 'bg-gradient-to-br from-emerald-400 to-teal-500 border-none text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.35)]';
                } else if (status === 'yellow') {
                  tileClass += 'bg-gradient-to-br from-amber-400 to-orange-500 border-none text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.35)]';
                } else {
                  tileClass += 'bg-gradient-to-br from-[#1b172a] to-[#120d20] border-none text-slate-500';
                }
              } else if (isCurrentRow) {
                if (char) {
                  tileClass += 'border-neon-purple text-neon-purple bg-[#1a1433]/30 tile-pop shadow-[0_0_12px_rgba(168,85,247,0.25)]';
                } else {
                  tileClass += 'border-white/[0.08] bg-[#0c091f]/35 text-transparent';
                }
              } else {
                tileClass += 'border-white/[0.03] bg-[#070510]/20 text-transparent opacity-30';
              }

              return (
                <div key={colIndex} className={tileClass} style={tileStyle}>
                  {char}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
