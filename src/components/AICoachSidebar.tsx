import React from 'react';
import { PositionalProbabilities, Recommendation } from '../utils/ai-engine';

interface AICoachSidebarProps {
  survivingPoolCount: number;
  totalPoolCount: number;
  recommendations: Recommendation[];
  positionalProbabilities: PositionalProbabilities;
  greenLetters: (string | null)[];
  onSelectRecommendation: (word: string) => void;
  guessCount: number;
  onClose?: () => void;
}

export default function AICoachSidebar({
  survivingPoolCount,
  totalPoolCount,
  recommendations,
  positionalProbabilities,
  greenLetters,
  onSelectRecommendation,
  guessCount,
  onClose,
}: AICoachSidebarProps) {
  
  // Calculate percentage reduction
  const reductionPercentage = guessCount > 0 
    ? (((totalPoolCount - survivingPoolCount) / totalPoolCount) * 100).toFixed(2)
    : '0.00';

  return (
    <aside className="w-full h-full bg-[#0a0715]/95 backdrop-blur-lg flex flex-col text-slate-200 select-none">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.05] shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-neon-teal animate-pulse shadow-[0_0_8px_#06b6d4]"></div>
          <h2 className="text-sm font-black tracking-widest text-slate-100 uppercase">
            AI COACH INSIGHTS
          </h2>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Close insights"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Scrollable insights container */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
        {/* 1. Surviving Pool Count */}
        <div className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-4 flex flex-col gap-3">
          <h3 className="text-[10px] font-black uppercase tracking-wider text-neon-teal">
            SURVIVING CORPUS POOL
          </h3>
          <div className="flex justify-between items-baseline">
            <span className="text-3xl font-extrabold text-white tracking-tight">
              {survivingPoolCount.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              words remaining
            </span>
          </div>
          
          {guessCount > 0 ? (
            <div className="mt-1">
              <div className="w-full bg-white/[0.06] rounded-full h-2 mb-2 overflow-hidden border border-white/[0.03]">
                <div 
                  className="bg-gradient-to-r from-neon-teal to-wordle-green h-2 rounded-full transition-all duration-500 ease-out" 
                  style={{ width: `${reductionPercentage}%` }}
                ></div>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-400">
                Corpus size reduced by <span className="text-wordle-green font-bold">{reductionPercentage}%</span>.
              </p>
            </div>
          ) : (
            <p className="text-[11px] leading-relaxed text-slate-400">
              Submit your first guess to begin pruning the word corpus.
            </p>
          )}
        </div>

        {/* 2. Top Recommendations */}
        <div className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-4 flex flex-col gap-3">
          <h3 className="text-[10px] font-black uppercase tracking-wider text-neon-purple">
            OPTIMAL RECOMMENDATIONS
          </h3>
          
          {recommendations.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {recommendations.map((rec, index) => {
                const maxScore = recommendations[0].score || 1;
                const barWidth = Math.max(5, (rec.score / maxScore) * 100);

                return (
                  <button 
                    key={rec.word}
                    onClick={() => onSelectRecommendation(rec.word)}
                    className="group w-full flex flex-col gap-1 text-left p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.03] hover:border-neon-teal/20 transition-all cursor-pointer"
                    title="Click to copy word to input grid"
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="font-mono text-sm font-black text-white tracking-widest uppercase group-hover:text-neon-teal transition-colors">
                        {index + 1}. {rec.word}
                      </span>
                      <span className="text-[9px] font-bold text-neon-teal bg-neon-teal/10 px-1.5 py-0.5 rounded-md border border-neon-teal/20">
                        {rec.score}% MATCH
                      </span>
                    </div>
                    <div className="w-full bg-white/[0.04] rounded-full h-1 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-neon-purple to-neon-teal h-1 rounded-full group-hover:from-neon-teal group-hover:to-neon-teal transition-all duration-300"
                        style={{ width: `${barWidth}%` }}
                      ></div>
                    </div>
                  </button>
                );
              })}
              <span className="text-[9px] text-slate-500 font-bold text-center mt-1 select-none">
                💡 Click any recommendation to auto-fill your row.
              </span>
            </div>
          ) : (
            <p className="text-[11px] leading-relaxed text-slate-400 italic">
              Waiting for word filtering criteria...
            </p>
          )}
        </div>

        {/* 3. Positional Trends */}
        <div className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-4 flex flex-col gap-3">
          <h3 className="text-[10px] font-black uppercase tracking-wider text-neon-pink">
            LETTER POSITION PROBABILITIES
          </h3>
          
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 5 }).map((_, posIndex) => {
              const greenChar = greenLetters[posIndex];
              
              // Get top letter candidates at this position
              const posProbs = positionalProbabilities[posIndex] || {};
              const candidates = Object.entries(posProbs)
                .filter(([_, prob]) => prob > 0)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);

              return (
                <div key={posIndex} className="flex items-center gap-3">
                  <div className="w-6 h-6 shrink-0 flex items-center justify-center rounded-lg text-xs font-black bg-white/[0.04] text-slate-400 border border-white/[0.03]">
                    {posIndex + 1}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    {greenChar ? (
                      <div className="flex justify-between items-center text-[10px] text-emerald-400 font-black bg-emerald-500/5 border border-emerald-500/20 px-2 py-0.5 rounded-lg">
                        <span>VERIFIED</span>
                        <span className="uppercase text-xs font-mono font-bold tracking-widest">{greenChar}</span>
                      </div>
                    ) : candidates.length > 0 ? (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {candidates.map(([char, prob]) => (
                          <div 
                            key={char} 
                            className="flex items-baseline gap-1 bg-white/[0.02] border border-white/[0.04] px-1.5 py-0.5 rounded-lg select-none hover:bg-white/[0.05]"
                            title={`${prob}% likely at slot ${posIndex + 1}`}
                          >
                            <span className="font-mono font-bold text-slate-200 uppercase text-xs">{char}</span>
                            <span className="text-[9px] text-slate-400 font-semibold">{prob.toFixed(0)}%</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 italic font-medium">No candidates</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
