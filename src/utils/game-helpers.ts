export type LetterStatus = 'green' | 'yellow' | 'grey';

/**
 * Calculates the feedback status (green, yellow, grey) for each letter of a guess
 * against a secret target word, respecting duplicate letter rules.
 */
export function getLetterStatuses(guess: string, target: string): LetterStatus[] {
  const statuses: LetterStatus[] = Array(5).fill('grey');
  const targetLetters = target.split('');
  const guessLetters = guess.split('');

  // Step 1: Mark all Green matches (correct letter at correct index)
  for (let i = 0; i < 5; i++) {
    if (guessLetters[i] === targetLetters[i]) {
      statuses[i] = 'green';
      targetLetters[i] = '_'; // Consume this letter so it can't be used for yellow
      guessLetters[i] = '';   // Clear it from guess letter processing
    }
  }

  // Step 2: Mark Yellow matches (correct letter at incorrect index)
  for (let i = 0; i < 5; i++) {
    if (guessLetters[i] === '') continue; // Skip already matched greens

    const yellowIndex = targetLetters.indexOf(guessLetters[i]);
    if (yellowIndex !== -1) {
      statuses[i] = 'yellow';
      targetLetters[yellowIndex] = '_'; // Consume this letter
    }
  }

  return statuses;
}

interface HardModeCheckResult {
  isValid: boolean;
  errorReason?: string;
}

/**
 * Validates whether a guess satisfies the Hard Mode constraints based on the
 * previous guess and its letter feedback.
 */
export function checkHardModeConstraints(
  guess: string,
  prevGuess: string,
  prevStatuses: LetterStatus[]
): HardModeCheckResult {
  const guessLetters = guess.split('');
  const prevLetters = prevGuess.split('');

  // 1. Check Green constraints (must use green letters in the same positions)
  for (let i = 0; i < 5; i++) {
    if (prevStatuses[i] === 'green') {
      if (guessLetters[i] !== prevLetters[i]) {
        const ordinal = ['1st', '2nd', '3rd', '4th', '5th'][i];
        return {
          isValid: false,
          errorReason: `${ordinal} letter must be ${prevLetters[i].toUpperCase()}`,
        };
      }
    }
  }

  // 2. Check Yellow constraints (must contain yellow letters)
  // Gather all unique yellow letters and how many times they occurred as yellow/green in prevGuess.
  // In Hard Mode, if a letter is yellow, it must be present in the new guess.
  const yellowLettersUsed = new Map<string, number>();
  
  // Count yellows in the previous guess
  for (let i = 0; i < 5; i++) {
    if (prevStatuses[i] === 'yellow') {
      const char = prevLetters[i];
      yellowLettersUsed.set(char, (yellowLettersUsed.get(char) || 0) + 1);
    }
  }

  // Verify that the new guess has at least the required counts of these yellow letters
  for (const [char, count] of yellowLettersUsed.entries()) {
    // Count occurrences of 'char' in new guess
    const newCount = guessLetters.filter(c => c === char).length;
    if (newCount < count) {
      return {
        isValid: false,
        errorReason: `Guess must contain ${char.toUpperCase()}`,
      };
    }
  }

  return { isValid: true };
}
