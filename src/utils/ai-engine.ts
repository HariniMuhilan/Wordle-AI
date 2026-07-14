import { LetterStatus, getLetterStatuses } from './game-helpers';

export interface GuessHistoryEntry {
  guess: string;
  statuses: LetterStatus[];
}

export type PositionalProbabilities = Record<string, number>[];

/**
 * Filters the vocabulary list down to words that are consistent with all previous guesses and feedback.
 */
export function filterSurvivingPool(
  vocabulary: string[],
  history: GuessHistoryEntry[]
): string[] {
  if (history.length === 0) {
    return vocabulary;
  }

  return vocabulary.filter(word => {
    // A candidate word is valid if and only if, assuming it were the secret word,
    // it would generate the exact same feedback for all previous guesses.
    for (const entry of history) {
      const generatedStatuses = getLetterStatuses(entry.guess, word);
      for (let i = 0; i < 5; i++) {
        if (generatedStatuses[i] !== entry.statuses[i]) {
          return false;
        }
      }
    }
    return true;
  });
}

/**
 * Calculates the percentage likelihood of each letter appearing at each of the 5 index positions
 * based ONLY on the surviving pool of words.
 */
export function calculatePositionalProbabilities(
  survivingPool: string[]
): PositionalProbabilities {
  const poolSize = survivingPool.length;
  
  // Initialize probabilities array: 5 positions, each mapping letter -> count/probability
  const probs: PositionalProbabilities = Array.from({ length: 5 }, () => {
    const letterMap: Record<string, number> = {};
    // Initialize all lowercase letters a-z with 0
    for (let code = 97; code <= 122; code++) {
      letterMap[String.fromCharCode(code)] = 0;
    }
    return letterMap;
  });

  if (poolSize === 0) {
    return probs;
  }

  // Count letter occurrences at each position
  for (const word of survivingPool) {
    for (let i = 0; i < 5; i++) {
      const char = word[i];
      if (probs[i][char] !== undefined) {
        probs[i][char]++;
      }
    }
  }

  // Convert counts to probabilities (percentage values 0 to 100)
  for (let i = 0; i < 5; i++) {
    for (const char in probs[i]) {
      probs[i][char] = parseFloat(((probs[i][char] / poolSize) * 100).toFixed(1));
    }
  }

  return probs;
}

export interface Recommendation {
  word: string;
  score: number;
}

/**
 * Scores all surviving words by summing the positional probabilities of their unique letters.
 * Returns the top 3 highest-scoring words.
 */
export function getRecommendations(
  survivingPool: string[],
  probabilities: PositionalProbabilities,
  limit: number = 3
): Recommendation[] {
  if (survivingPool.length === 0) {
    return [];
  }

  const scoredWords = survivingPool.map(word => {
    let score = 0;
    const seenLetters = new Set<string>();

    for (let i = 0; i < 5; i++) {
      const char = word[i];
      if (!seenLetters.has(char)) {
        score += probabilities[i][char] || 0;
        seenLetters.add(char);
      }
    }

    // Keep score as a rounded percentage
    return {
      word,
      score: parseFloat(score.toFixed(1)),
    };
  });

  // Sort by score descending
  scoredWords.sort((a, b) => b.score - a.score);

  // Return the top N recommendations
  return scoredWords.slice(0, limit);
}
