import React from 'react';

export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  guessesDistribution: Record<number, number>;
}

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  maxAttempts: number;
  onResetStats?: () => void;
  difficulty?: 'easy' | 'normal' | 'hard';
  onDifficultyChange?: (mode: 'easy' | 'normal' | 'hard') => void;
  isAICoachEnabled?: boolean;
  onAICoachToggle?: () => void;
}

export default function StatsModal({
  isOpen,
  onClose,
  stats,
  maxAttempts,
  onResetStats,
  difficulty,
  onDifficultyChange,
  isAICoachEnabled,
  onAICoachToggle,
}: StatsModalProps) {
  if (!isOpen) return null;

  const winPercentage = stats.gamesPlayed > 0 
    ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
    : 0;

  const distributionValues = Object.values(stats.guessesDistribution);
  const maxDistributionCount = Math.max(1, ...distributionValues);

  return (
    <div className="absolute inset-0 bg-[#040209]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none">
      <div 
        className="w-full max-w-sm bg-[#0c0a1b]/95 border border-white/[0.06] rounded-3xl shadow-2xl p-5 relative flex flex-col gap-5 text-slate-100 overflow-y-auto max-h-[90%]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/[0.05] pb-2.5">
          <h2 className="text-sm font-black uppercase tracking-widest text-neon-teal">
            DASHBOARD & SETTINGS
          </h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-2 text-center shrink-0">
          <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-2xl">
            <div className="text-xl font-black text-white">{stats.gamesPlayed}</div>
            <div className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Played</div>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-2xl">
            <div className="text-xl font-black text-white">{winPercentage}%</div>
            <div className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Win %</div>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-2xl">
            <div className="text-xl font-black text-neon-purple">{stats.currentStreak}</div>
            <div className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Streak</div>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-2xl">
            <div className="text-xl font-black text-emerald-400">{stats.maxStreak}</div>
            <div className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Max Stk</div>
          </div>
        </div>

        {/* Guess Distribution Chart */}
        <div className="flex flex-col gap-2 shrink-0">
          <h3 className="text-[9px] font-black uppercase tracking-wider text-slate-400">
            GUESS DISTRIBUTION
          </h3>
          <div className="flex flex-col gap-1.5 font-mono">
            {Array.from({ length: maxAttempts }).map((_, index) => {
              const attemptNum = index + 1;
              const count = stats.guessesDistribution[attemptNum] || 0;
              const barPercentage = (count / maxDistributionCount) * 100;

              return (
                <div key={attemptNum} className="flex items-center gap-2">
                  <span className="w-3 text-xs font-bold text-slate-400 text-right">
                    {attemptNum}
                  </span>
                  <div className="flex-1 bg-white/[0.02] h-5 rounded-lg overflow-hidden border border-white/[0.03]">
                    {count > 0 ? (
                      <div 
                        className="bg-gradient-to-r from-neon-teal to-emerald-400 h-full flex items-center justify-end pr-2 text-[10px] font-bold text-slate-950 transition-all duration-500 ease-out"
                        style={{ width: `${Math.max(8, barPercentage)}%` }}
                      >
                        {count}
                      </div>
                    ) : (
                      <div className="w-1 h-full bg-white/[0.06] rounded"></div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Configuration Settings */}
        <div className="flex flex-col gap-3.5 border-t border-white/[0.05] pt-3.5 shrink-0">
          <h3 className="text-[9px] font-black uppercase tracking-wider text-slate-400">
            GAME SETTINGS
          </h3>

          {/* Difficulty mode selection */}
          {difficulty && onDifficultyChange && (
            <div className="flex items-center justify-between bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-2xl">
              <span className="text-xs font-bold text-slate-300">DIFFICULTY MODE</span>
              <div className="flex bg-slate-950/60 p-0.5 rounded-xl border border-white/[0.04]">
                {(['easy', 'normal', 'hard'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => onDifficultyChange(mode)}
                    className={`px-2 py-1 text-[9px] font-black uppercase rounded-lg transition-all cursor-pointer ${
                      difficulty === mode 
                        ? 'bg-neon-purple/20 text-neon-purple border border-neon-purple/20 shadow-sm' 
                        : 'text-slate-400 border border-transparent'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* AI Coach switch toggle */}
          {onAICoachToggle && isAICoachEnabled !== undefined && (
            <div className="flex items-center justify-between bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-2xl">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-300">AI INSIGHTS COACH</span>
                <span className="text-[9px] text-slate-400 mt-0.5">Toggle predictive matrix & optimal recommendations</span>
              </div>
              <button
                onClick={onAICoachToggle}
                className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 flex items-center cursor-pointer ${
                  isAICoachEnabled ? 'bg-gradient-to-r from-neon-teal to-neon-purple' : 'bg-slate-800'
                }`}
              >
                <div className={`w-4.5 h-4.5 rounded-full bg-slate-950 transition-transform duration-200 ${
                  isAICoachEnabled ? 'translate-x-4.5' : 'translate-x-0'
                }`}></div>
              </button>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-1 border-t border-white/[0.05] pt-3.5 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-neon-teal to-neon-purple hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider transition-all duration-150 shadow-[0_4px_14px_rgba(6,182,212,0.2)] active:scale-98 cursor-pointer"
          >
            Close Dashboard
          </button>
          {onResetStats && (
            <button
              onClick={() => {
                if (confirm("Are you sure you want to reset your statistics?")) {
                  onResetStats();
                }
              }}
              className="py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-red-500/10 hover:text-red-400 text-slate-400 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border border-white/[0.03]"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
