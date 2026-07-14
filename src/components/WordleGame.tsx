'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Grid from './Grid';
import Keyboard from './Keyboard';
import AICoachSidebar from './AICoachSidebar';
import StatsModal, { GameStats } from './StatsModal';
import VocabModal from './VocabModal';
import { EASY_TARGETS, NORMAL_TARGETS, VALID_GUESSES } from '../utils/words-data';
import { getLetterStatuses, checkHardModeConstraints, LetterStatus } from '../utils/game-helpers';
import { filterSurvivingPool, calculatePositionalProbabilities, getRecommendations, PositionalProbabilities, Recommendation } from '../utils/ai-engine';

const LOCAL_STORAGE_STATS_KEY = 'wordle_ai_coach_user_stats';

const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  guessesDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
};

export default function WordleGame() {
  // Game Configuration State
  const [difficulty, setDifficulty] = useState<'easy' | 'normal' | 'hard'>('normal');
  const [secretWord, setSecretWord] = useState<string>('');
  
  // Game Play State
  const [guesses, setGuesses] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<LetterStatus[][]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [greenLetters, setGreenLetters] = useState<(string | null)[]>([null, null, null, null, null]);

  // UI Interactive States
  const [shakeRowIndex, setShakeRowIndex] = useState<number | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' | 'info' } | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [showVocab, setShowVocab] = useState<boolean>(false);
  const [vocabWord, setVocabWord] = useState<string | null>(null);
  const [stats, setStats] = useState<GameStats>(DEFAULT_STATS);
  const [isAICoachEnabled, setIsAICoachEnabled] = useState<boolean>(true);

  // AI State
  const [survivingPool, setSurvivingPool] = useState<string[]>(VALID_GUESSES);
  
  // Max attempts: Easy mode gets 7, others get 6
  const maxAttempts = difficulty === 'easy' ? 7 : 6;

  // Load AI coach toggle setting
  useEffect(() => {
    const stored = localStorage.getItem('wordle_ai_coach_enabled');
    if (stored !== null) {
      setIsAICoachEnabled(stored === 'true');
    }
  }, []);

  const handleAICoachToggle = () => {
    setIsAICoachEnabled(prev => {
      const next = !prev;
      localStorage.setItem('wordle_ai_coach_enabled', String(next));
      if (!next) {
        setIsSidebarOpen(false);
      }
      showToastMessage(next ? 'AI Coach Enabled 🤖' : 'AI Coach Disabled', 'info');
      return next;
    });
  };

  // Load stats from LocalStorage
  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_STATS_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Merge with DEFAULT_STATS in case of missing keys
        setStats({
          ...DEFAULT_STATS,
          ...parsed,
          guessesDistribution: {
            ...DEFAULT_STATS.guessesDistribution,
            ...(parsed.guessesDistribution || {}),
          }
        });
      } catch (e) {
        setStats(DEFAULT_STATS);
      }
    }
  }, []);

  // Set toast notifications helper
  const showToastMessage = useCallback((message: string, type: 'error' | 'success' | 'info' = 'info') => {
    setToast({ message, type });
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Initialize a new game
  const initGame = useCallback((mode = difficulty) => {
    const list = mode === 'easy' ? EASY_TARGETS : NORMAL_TARGETS;
    const randomWord = list[Math.floor(Math.random() * list.length)];
    
    setSecretWord(randomWord);
    setGuesses([]);
    setStatuses([]);
    setCurrentGuess('');
    setGameStatus('playing');
    setGreenLetters([null, null, null, null, null]);
    setSurvivingPool(VALID_GUESSES);

    // Debugging secret word logs for validation
    console.log(`Wordle AI Coach target: ${randomWord.toUpperCase()}`);
  }, [difficulty]);

  // Run initial game setup
  useEffect(() => {
    initGame();
  }, [initGame]);

  // Recalculate AI analysis whenever guesses changes
  useEffect(() => {
    const history = guesses.map((g, idx) => ({
      guess: g,
      statuses: statuses[idx],
    }));

    const pool = filterSurvivingPool(VALID_GUESSES, history);
    setSurvivingPool(pool);
  }, [guesses, statuses]);

  // Derive probabilities and recommendations from the surviving pool
  const { probabilities, recommendations } = useMemo(() => {
    const probs = calculatePositionalProbabilities(survivingPool);
    const recs = getRecommendations(survivingPool, probs);
    return { probabilities: probs, recommendations: recs };
  }, [survivingPool]);

  // Handle virtual key letter presses
  const onChar = useCallback((char: string) => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length >= 5) return;
    setCurrentGuess(prev => prev + char);
  }, [currentGuess, gameStatus]);

  // Handle backspace delete
  const onDelete = useCallback(() => {
    if (gameStatus !== 'playing') return;
    setCurrentGuess(prev => prev.slice(0, -1));
  }, [gameStatus]);

  // Handle guess submission (Enter key)
  const onEnter = useCallback(() => {
    if (gameStatus !== 'playing') return;
    
    // Check if guess has length 5
    if (currentGuess.length !== 5) {
      showToastMessage('Not enough letters', 'error');
      setShakeRowIndex(guesses.length);
      setTimeout(() => setShakeRowIndex(null), 500);
      return;
    }

    const lowerGuess = currentGuess.toLowerCase();

    // Verify word exists in dictionary
    if (!VALID_GUESSES.includes(lowerGuess)) {
      showToastMessage('Not in word list', 'error');
      setShakeRowIndex(guesses.length);
      setTimeout(() => setShakeRowIndex(null), 500);
      return;
    }

    // Verify Hard Mode constraints if active and previous guesses exist
    if (difficulty === 'hard' && guesses.length > 0) {
      const prevGuess = guesses[guesses.length - 1];
      const prevStatus = statuses[statuses.length - 1];
      const hardModeCheck = checkHardModeConstraints(lowerGuess, prevGuess, prevStatus);
      
      if (!hardModeCheck.isValid) {
        showToastMessage(hardModeCheck.errorReason || 'Violated Hard Mode rules', 'error');
        setShakeRowIndex(guesses.length);
        setTimeout(() => setShakeRowIndex(null), 500);
        return;
      }
    }

    // Process valid guess
    const newStatuses = getLetterStatuses(lowerGuess, secretWord);
    const nextGuesses = [...guesses, lowerGuess];
    const nextStatuses = [...statuses, newStatuses];

    // Update verified green letters
    const nextGreens = [...greenLetters];
    for (let i = 0; i < 5; i++) {
      if (newStatuses[i] === 'green') {
        nextGreens[i] = lowerGuess[i];
      }
    }
    setGreenLetters(nextGreens);

    setGuesses(nextGuesses);
    setStatuses(nextStatuses);
    setCurrentGuess('');

    // Check Win/Loss conditions
    if (lowerGuess === secretWord) {
      // WIN
      setGameStatus('won');
      showToastMessage('Splendid!', 'success');
      
      // Update Stats
      const nextStats = {
        ...stats,
        gamesPlayed: stats.gamesPlayed + 1,
        gamesWon: stats.gamesWon + 1,
        currentStreak: stats.currentStreak + 1,
        maxStreak: Math.max(stats.maxStreak, stats.currentStreak + 1),
        guessesDistribution: {
          ...stats.guessesDistribution,
          [nextGuesses.length]: (stats.guessesDistribution[nextGuesses.length] || 0) + 1,
        },
      };
      setStats(nextStats);
      localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(nextStats));

      // Show definition first, then stats modal when definition is closed
      setTimeout(() => {
        setVocabWord(secretWord);
        setShowVocab(true);
      }, 1000);

    } else if (nextGuesses.length >= maxAttempts) {
      // LOSS
      setGameStatus('lost');
      showToastMessage(`Target: ${secretWord.toUpperCase()}`, 'info');

      // Update Stats
      const nextStats = {
        ...stats,
        gamesPlayed: stats.gamesPlayed + 1,
        currentStreak: 0,
      };
      setStats(nextStats);
      localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(nextStats));

      // Show definition first
      setTimeout(() => {
        setVocabWord(secretWord);
        setShowVocab(true);
      }, 1000);
    }

  }, [currentGuess, guesses, secretWord, statuses, stats, difficulty, greenLetters, maxAttempts, showToastMessage]);

  // Callback to reset stats
  const resetStats = () => {
    setStats(DEFAULT_STATS);
    localStorage.removeItem(LOCAL_STORAGE_STATS_KEY);
    showToastMessage('Stats reset successfully', 'info');
  };

  // Change difficulty setting
  const handleDifficultyChange = (mode: 'easy' | 'normal' | 'hard') => {
    if (guesses.length > 0 && gameStatus === 'playing') {
      if (confirm('Changing mode will restart the current game. Proceed?')) {
        setDifficulty(mode);
        initGame(mode);
      }
    } else {
      setDifficulty(mode);
      initGame(mode);
    }
  };

  // Auto-fill recommendation on click
  const selectRecommendation = (word: string) => {
    if (gameStatus !== 'playing') return;
    setCurrentGuess(word);
    showToastMessage(`Loaded: ${word.toUpperCase()}`, 'info');
  };

  // Open definition lookup for any word
  const handleWordClick = (word: string) => {
    setVocabWord(word);
    setShowVocab(true);
  };

  return (
    <div className="flex flex-col flex-1 w-full bg-bg-main relative min-h-0">
      {/* Toast Notification Container */}
      {toast && (
        <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
          <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shadow-xl backdrop-blur-md border ${
            toast.type === 'error' 
              ? 'bg-red-500/10 border-red-500/20 text-red-400 glow-pink' 
              : toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 glow-emerald'
              : 'bg-neon-teal/10 border-neon-teal/20 text-neon-teal glow-teal'
          }`}>
            {toast.message}
          </div>
        </div>
      )}

      {/* Premium Compact Header */}
      <header className="border-b border-white/[0.05] bg-bg-card backdrop-blur-md sticky top-0 z-30 px-4 py-2.5 flex items-center justify-between w-full shrink-0 select-none">
        <h1 className="text-base font-black uppercase tracking-widest text-slate-100 flex items-center gap-1">
          WORDLE <span className="bg-gradient-to-r from-neon-teal to-neon-purple bg-clip-text text-transparent font-extrabold">AI</span>
        </h1>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Stats & Settings Gear */}
          <button
            onClick={() => setShowStats(true)}
            className="p-1.5 rounded-lg border border-white/[0.06] bg-slate-950/40 text-slate-400 hover:text-slate-200 transition-colors active:scale-95 cursor-pointer"
            title="Stats & Settings"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-4.5 h-4.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.557 0 1.02.4 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774a1.125 1.125 0 01.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .557-.4 1.02-.94 1.11l-.893.149c-.425.07-.765.385-.93.78-.165.398-.143.854.107 1.204l.527.738a1.125 1.125 0 01-.12 1.45l-.774.773a1.125 1.125 0 01-1.45.12l-.737-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.557 0-1.02-.4-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527a1.125 1.125 0 01-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.557.4-1.02.94-1.11l.894-.149c.424-.07.765-.385.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.774-.773a1.125 1.125 0 011.45-.12l.738.527c.35.25.806.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>

          {/* AI Insights Coach Panel Drawer Button */}
          {isAICoachEnabled && (
            <button
              onClick={() => setIsSidebarOpen(prev => !prev)}
              className={`p-1.5 rounded-lg border transition-all active:scale-95 cursor-pointer flex items-center justify-center ${
                isSidebarOpen
                  ? 'border-neon-teal/40 bg-neon-teal/10 text-neon-teal shadow-[0_0_8px_rgba(6,182,212,0.25)]'
                  : 'border-white/[0.06] bg-slate-950/40 text-slate-400 hover:text-slate-200'
              }`}
              title="Toggle AI Coach Insights"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-4.5 h-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 21m0 0l-.813-5.096M9 21h3m-3.07-19.141a4.41 4.41 0 016.14 6.14M18 9.07a8.217 8.217 0 00-6.14-6.14M18 9.07a8.217 8.217 0 01-6.14 6.14m6.14-6.14h3m-2.25 0V9M12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008z" />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* Main Layout Container */}
      <main className="flex-1 flex flex-col items-center justify-between p-3.5 relative overflow-hidden w-full min-h-0">
        {/* Game Over Panel Banner */}
        {gameStatus !== 'playing' && (
          <div className="bg-[#120a2b]/80 border border-neon-purple/20 rounded-xl p-3.5 flex items-center justify-between gap-4 w-full animate-pop-in shrink-0 mb-2">
            <div>
              <h3 className="font-extrabold text-[10px] uppercase tracking-wider text-neon-purple">Game Over</h3>
              <p className="text-xs font-semibold text-slate-200 mt-0.5">
                {gameStatus === 'won' 
                  ? `Won in ${guesses.length} attempts!` 
                  : `Secret word: ${secretWord.toUpperCase()}`
                }
              </p>
            </div>
            <button
              onClick={() => initGame()}
              className="py-1.5 px-3.5 rounded-lg bg-gradient-to-r from-neon-teal to-neon-purple text-slate-950 font-black text-[10px] uppercase tracking-wider hover:brightness-115 shadow-md active:scale-95 transition-all cursor-pointer"
            >
              Play Again
            </button>
          </div>
        )}

        {/* Grid Panel Container */}
        <div className="flex-1 flex items-center justify-center w-full min-h-0 py-2">
          <Grid
            guesses={guesses}
            statuses={statuses}
            currentGuess={currentGuess}
            maxAttempts={maxAttempts}
            shakeRowIndex={shakeRowIndex}
            onWordClick={handleWordClick}
          />
        </div>

        {/* Virtual Keyboard Container */}
        <div className="w-full shrink-0 pt-2">
          <Keyboard
            onChar={onChar}
            onDelete={onDelete}
            onEnter={onEnter}
            guesses={guesses}
            statuses={statuses}
          />
        </div>

        {/* Absolute-positioned Drawer inside the container */}
        {isAICoachEnabled && (
          <>
            {/* Mobile backdrop overlay inside mobile frame */}
            <div 
              onClick={() => setIsSidebarOpen(false)}
              className={`absolute inset-0 bg-black/60 backdrop-blur-xs z-30 transition-opacity duration-300 cursor-pointer ${
                isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
            ></div>
            
            {/* Sliding Panel */}
            <div className={`
              absolute inset-y-0 right-0 w-[85%] max-w-[340px] z-40 bg-[#0a0715]/95 border-l border-white/[0.06] shadow-2xl flex flex-col
              transform transition-transform duration-300 ease-in-out
              ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
            `}>
              <AICoachSidebar
                survivingPoolCount={survivingPool.length}
                totalPoolCount={VALID_GUESSES.length}
                recommendations={recommendations}
                positionalProbabilities={probabilities}
                greenLetters={greenLetters}
                onSelectRecommendation={(word) => {
                  selectRecommendation(word);
                  setIsSidebarOpen(false);
                }}
                guessCount={guesses.length}
                onClose={() => setIsSidebarOpen(false)}
              />
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      <StatsModal
        isOpen={showStats}
        onClose={() => setShowStats(false)}
        stats={stats}
        maxAttempts={maxAttempts}
        onResetStats={resetStats}
        isAICoachEnabled={isAICoachEnabled}
        onAICoachToggle={handleAICoachToggle}
        difficulty={difficulty}
        onDifficultyChange={handleDifficultyChange}
      />

      <VocabModal
        isOpen={showVocab}
        onClose={() => {
          setShowVocab(false);
          // If the game ended, show the stats modal right after definition closed
          if (gameStatus !== 'playing') {
            setShowStats(true);
          }
        }}
        word={vocabWord}
      />
    </div>
  );
}
