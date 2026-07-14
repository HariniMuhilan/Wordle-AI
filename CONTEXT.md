**System Prompt / Context Document: Wordle AI Coach**

**1\. Project Overview & Objective**

We are building a highly polished, interactive web-based **Wordle clone with an embedded AI Coach**. The core philosophy of this application is productivity and learning: it functions as a standard word puzzle game, but enhances vocabulary through dynamic pop-up word definitions and serves as a data science showcase by displaying a real-time, statistical breakdown of the AI's "thinking process" as the board updates.

The entire application runs **100% client-side** in the browser. No external Python or backend machine learning servers are allowed. All probability matrices, filtering layers, and game state metrics must execute instantly in JavaScript/TypeScript.

**2\. Core Feature Specifications**

**A. The Gameplay & Sleek UI**

- **Classic Wordle Grid:** 6 rows of 5-letter letter tiles.
- **Difficulty Modes:**
  - _Easy:_ Gives the user 7 attempts instead of 6, and filters out highly obscure archaic words from the target list.
  - _Normal:_ Standard Wordle rules (6 attempts, traditional target list).
  - _Hard:_ Enforces Wordle's native "Hard Mode" where any revealed hints (Green or Yellow tiles) _must_ be used in subsequent guesses.
- **Interactive Modals:**
  - **Vocabulary Pop-up:** Triggered immediately when a game ends (win or lose), or accessible via clicking a played word, showing a sleek dictionary card with the definition and usage of the target word.
  - **User Stats Dashboard:** Tracks historical analytics (played games, win percentage, current streak, max streak, and guess distribution graph) saved locally.

**B. The Client-Side AI Engine ("The Brain")**

The AI does not cheat by looking at the secret target word. Instead, it plays alongside the user as a predictive coach by reading the current board state constraints:

- **Constraint Filtering Layer:** Takes the 13,000-word vocabulary dictionary and dynamically filters it down to a surviving subset by processing:
  - Green (Correct letter, correct index)
  - Yellow (Correct letter, incorrect index)
  - Grey (Letter completely eliminated)
- **Dynamic Positional Probability (N-Gram Hybrid):** Loops through the _surviving pool of words only_ to calculate the percentage likelihood of each letter appearing at each of the 5 specific index positions.
- **AI Recommendation Matrix:** Scores all surviving words by summing the positional probabilities of their unique letters. The top 3 highest-scoring words are offered to the user as optimal strategic recommendations.

**C. The AI Insights Panel (UI Component)**

A dedicated sidebar panel that displays the AI's real-time analytical output after every guess:

- **Surviving Pool Count:** Total number of valid words remaining (e.g., "Pool reduced from 2,300 to 42 words").
- **Top Recommendations:** List of the top 3 computed words alongside their algorithmic confidence scores.
- **Positional Trends:** A visual layout showing the most likely letter candidates for any empty or unverified slots based on the remaining corpus metrics.

**3\. Tech Stack & Architecture Constraints**

- **Framework:** Next.js (App Router preferred) with TypeScript.
- **Styling:** Tailwind CSS (Dark-themed palette: dark slates/zincs with neon teal and emerald accent highlights for a modern, sleek tech aesthetic).
- **State Management:** Standard React state hooks (useState, useEffect) passing clean board state objects ({ letter: string, status: 'green' | 'yellow' | 'grey' }\[\]\[\]) straight down into a pure functional processing utility.
- **Data Storage:** Native browser localStorage to save persistent user analytics.