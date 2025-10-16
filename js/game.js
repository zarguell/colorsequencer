const Game = (() => {
    let state = {};
    let puzzles = {};
const MAX_ATTEMPTS = 6;

import { hexToRgb, rgbToHex, calculateFeedback, isAestheticallyPleasing, rgbToHsl } from './feedback.js';
import { loadGameState, saveGameState, loadStats, saveStats, loadSettings, saveSettings, isLocalStorageAvailable } from './storage.js';
import { renderGuessHistory, showModal, hideModal, displayError, updateColorInputs, updateDifficultyHint, displayStorageWarning, elements } from './ui.js';

    async function init() {
        await fetchPuzzles();
        setupEventListeners();
        if (!isLocalStorageAvailable()) {
            displayStorageWarning(true);
        }
        loadGame();
        updateUI();
    }

    async function fetchPuzzles() {
        try {
            const response = await fetch('data/puzzles.json');
            puzzles = await response.json();
        } catch (error) {
            console.error("Failed to load puzzles:", error);
            // Implement fallback puzzle generation if needed
        }
    }

    function loadGame() {
        const savedState = loadGameState();
        const today = getFormattedDate();

        if (savedState && savedState.currentDate === today) {
            state = savedState;
        } else {
            startNewGame();
        }
    }

    function startNewGame() {
        const today = getFormattedDate();
        const settings = loadSettings();
        state = {
            currentDate: today,
            guesses: [],
            targetColor: puzzles[today] || generateFallbackPuzzle(today),
            solved: false,
            attempts: 0,
            difficulty: settings.difficulty,
        };
        saveGameState(state);
    }

    function submitGuess() {
        if (state.solved || state.attempts >= MAX_ATTEMPTS) return;

        const hexInput = elements.hexInput;
        let guess = hexInput.value.toUpperCase();

        if (!guess.startsWith('#')) {
            guess = '#' + guess;
        }

        if (!isValidHex(guess)) {
            displayError("Invalid color code. Use format #RRGGBB");
            return;
        }
        if (state.guesses.includes(guess)) {
            displayError("You already tried that color.");
            return;
        }
        if (isHardModeViolation(guess)) {
            displayError("In Hard Mode, green components must stay green.");
            return;
        }

        state.attempts++;
        state.guesses.push(guess);

        if (guess === state.targetColor) {
            handleWin();
        } else if (state.attempts >= MAX_ATTEMPTS) {
            handleLoss();
        }

        saveGameState(state);
        updateUI();
    }

    function handleWin() {
        state.solved = true;
        updateStats(true);
        const targetRgb = hexToRgb(state.targetColor);
        const targetHsl = rgbToHsl(targetRgb.r, targetRgb.g, targetRgb.b);
        showModal("You Win!", `The color was ${state.targetColor}.<br>RGB: (${targetRgb.r}, ${targetRgb.g}, ${targetRgb.b})<br>HSL: (${Math.round(targetHsl.h)}, ${Math.round(targetHsl.s)}%, ${Math.round(targetHsl.l)}%)`, true);
        document.body.style.transition = 'background-color 1s';
        document.body.style.backgroundColor = state.targetColor;
        // TODO: Implement confetti or particle effect here
    }

    function handleLoss() {
        updateStats(false);
        showModal("So Close!", `The target color was ${state.targetColor}. Better luck tomorrow!`);
    }

    function updateStats(won) {
        const stats = loadStats();
        stats.played++;
        if (won) {
            stats.won++;
            stats.currentStreak++;
            stats.maxStreak = Math.max(stats.maxStreak, stats.currentStreak);
            const attemptKey = state.attempts;
            stats.guessDistribution[attemptKey] = (stats.guessDistribution[attemptKey] || 0) + 1;
        } else {
            stats.currentStreak = 0;
        }
        saveStats(stats);
    }
    
    function changeDifficulty(newDifficulty) {
        state.difficulty = newDifficulty;
        saveSettings({ ...loadSettings(), difficulty: newDifficulty });
        updateDifficultyHint(state.difficulty);
        // Potentially restart game or just apply rules going forward
    }

    function isHardModeViolation(guess) {
        if (state.difficulty !== 'hard' || state.guesses.length === 0) {
            return false;
        }
        const lastGuess = state.guesses[state.guesses.length - 1];
        const lastFeedback = calculateFeedback(lastGuess, state.targetColor);
        const currentFeedback = calculateFeedback(guess, state.targetColor);

        if (lastFeedback.r.zone === 'green' && currentFeedback.r.zone !== 'green') return true;
        if (lastFeedback.g.zone === 'green' && currentFeedback.g.zone !== 'green') return true;
        if (lastFeedback.b.zone === 'green' && currentFeedback.b.zone !== 'green') return true;

        return false;
    }

    function updateUI() {
        renderGuessHistory(state.guesses, state.targetColor);
        elements.difficulty.value = state.difficulty;
        updateDifficultyHint(state.difficulty);
    }

    function getFormattedDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function isValidHex(hex) {
        return /^#[0-9A-F]{6}$/i.test(hex);
    }
    
    function generateFallbackPuzzle(date) {
        const seed = parseInt(date.replace(/-/g, ''));
        let r, g, b;
        let attempts = 0;
        const maxAttempts = 100; // Prevent infinite loop in case of very strict criteria

        do {
            // Simple deterministic "random" color based on date and attempts
            r = (seed * 123 + attempts) % 256;
            g = (seed * 456 + attempts) % 256;
            b = (seed * 789 + attempts) % 256;

            if (state.difficulty === 'easy') {
                r = Math.round(r / 16) * 16;
                g = Math.round(g / 16) * 16;
                b = Math.round(b / 16) * 16;
            }
            attempts++;
        } while (state.difficulty === 'normal' && !isAestheticallyPleasing(r, g, b) && attempts < maxAttempts);

        return rgbToHex(r, g, b);
    }

    document.addEventListener('DOMContentLoaded', init);

    return {
        getState: () => state,
        submitGuess,
        changeDifficulty,
    };
})();
