const elements = {
    difficulty: document.getElementById('difficulty'),
    hexInput: document.getElementById('hex-input'),
    colorPicker: document.getElementById('color-picker'),
    submitGuess: document.getElementById('submit-guess'),
    redSlider: document.getElementById('red-slider'),
    greenSlider: document.getElementById('green-slider'),
    blueSlider: document.getElementById('blue-slider'),
    redValue: document.getElementById('red-value'),
    greenValue: document.getElementById('green-value'),
    blueValue: document.getElementById('blue-value'),
    presetPalette: document.querySelector('.preset-palette'),
    errorMessage: document.getElementById('error-message'),
    difficultyHint: document.getElementById('difficulty-hint'),
    storageWarning: document.getElementById('storage-warning'),
    guessHistory: document.getElementById('guess-history'),
    modal: document.getElementById('modal'),
    modalTitle: document.getElementById('modal-title'),
    modalBody: document.getElementById('modal-body'),
    shareButton: document.getElementById('share-button'),
    closeButton: document.querySelector('.close-button'),
    instructionsButton: document.getElementById('instructions-button'),
};

import { hexToRgb, rgbToHex, calculateFeedback } from './feedback.js';
import { MAX_ATTEMPTS, Game } from './game.js';
import { loadStats } from './storage.js';

function updateColorInputs(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return;

    elements.hexInput.value = hex;
    elements.colorPicker.value = hex;

    elements.redSlider.value = rgb.r;
    elements.greenSlider.value = rgb.g;
    elements.blueSlider.value = rgb.b;

    elements.redValue.textContent = rgb.r;
    elements.greenValue.textContent = rgb.g;
    elements.blueValue.textContent = rgb.b;
}

function renderGuessHistory(guesses, targetColor) {
    elements.guessHistory.innerHTML = '';
    guesses.forEach((guess, index) => {
        const feedback = calculateFeedback(guess, targetColor);
        const guessRow = document.createElement('div');
        guessRow.className = 'guess-row';

        const attemptNumber = `<div class="attempt-number">${index + 1}/${MAX_ATTEMPTS}</div>`;
        const swatch = `<div class="swatch" style="background-color: ${guess};"></div>`;
        const hexCode = `<div class="hex-code">${guess}</div>`;
        
        const feedbackBars = `
            <div class="feedback-bars">
                ${createFeedbackBar('R', feedback.r)}
                ${createFeedbackBar('G', feedback.g)}
                ${createFeedbackBar('B', feedback.b)}
            </div>
        `;

        guessRow.innerHTML = `${attemptNumber} ${swatch} ${hexCode} ${feedbackBars}`;
        elements.guessHistory.appendChild(guessRow);
    });
}

function createFeedbackBar(component, feedbackData) {
    const { zone, arrow, diff } = feedbackData;
    const difficulty = Game.getState().difficulty;
    const showArrow = difficulty !== 'expert';

    return `
        <div class="feedback-bar" style="background-color: var(--${zone}-zone);">
            <span>${component} ${showArrow ? arrow : ''}</span>
            <span>${diff}</span>
        </div>
    `;
}

function updateDifficultyHint(difficulty) {
    if (difficulty === 'easy') {
        elements.difficultyHint.textContent = "Hint: All components are multiples of 16";
    } else {
        elements.difficultyHint.textContent = "";
    }
}

function showModal(title, body, showStats = false) {
    elements.modalTitle.textContent = title;
    elements.modalBody.innerHTML = body;

    if (showStats) {
        const stats = loadStats();
        let statsHtml = '<h3>Guess Distribution</h3>';
        statsHtml += '<div class="guess-distribution">';
        for (let i = 1; i <= MAX_ATTEMPTS; i++) {
            const count = stats.guessDistribution[i] || 0;
            statsHtml += `<div class="distribution-row"><span>${i}/6:</span> <span class="bar" style="width: ${count * 10}px;">${count}</span></div>`;
        }
        const failedCount = stats.guessDistribution[0] || 0;
        statsHtml += `<div class="distribution-row"><span>X/6:</span> <span class="bar" style="width: ${failedCount * 10}px;">${failedCount}</span></div>`;
        statsHtml += '</div>';
        elements.modalBody.innerHTML += statsHtml;
    }

    elements.modal.style.display = 'block';
}

function generateShareText(guesses, targetColor, attempts, solved) {
    let shareText = `🎨 ColorSequencer #${Game.getState().currentDate.replace(/-/g, '')}\n`;
    guesses.forEach(guess => {
        const feedback = calculateFeedback(guess, targetColor);
        const rZone = feedback.r.zone === 'green' ? '🟢' : feedback.r.zone === 'yellow' ? '🟡' : '🔴';
        const gZone = feedback.g.zone === 'green' ? '🟢' : feedback.g.zone === 'yellow' ? '🟡' : '🔴';
        const bZone = feedback.b.zone === 'green' ? '🟢' : feedback.b.zone === 'yellow' ? '🟡' : '🔴';
        shareText += `${rZone}${gZone}${bZone}\n`;
    });
    if (solved) {
        shareText += `→ ${attempts}/${MAX_ATTEMPTS}\n`;
    } else {
        shareText += `→ X/${MAX_ATTEMPTS}\n`;
    }
    return shareText;
}

function hideModal() {
    elements.modal.style.display = 'none';
}

function displayError(message) {
    elements.errorMessage.textContent = message;
    setTimeout(() => {
        elements.errorMessage.textContent = '';
    }, 3000);
}

function displayStorageWarning(show) {
    if (show) {
        elements.storageWarning.textContent = "Warning: Local storage is not available. Your game progress and statistics will not be saved.";
    } else {
        elements.storageWarning.textContent = "";
    }
}

function setupEventListeners() {
    elements.hexInput.addEventListener('input', () => {
        const hex = elements.hexInput.value;
        const isValid = /^#?([0-9A-F]{3}){1,2}$/i.test(hex); // Allows #RGB or #RRGGBB
        if (isValid) {
            elements.hexInput.classList.remove('invalid');
            updateColorInputs(hex.startsWith('#') ? hex : '#' + hex);
        } else {
            elements.hexInput.classList.add('invalid');
        }
    });

    elements.colorPicker.addEventListener('input', () => {
        updateColorInputs(elements.colorPicker.value.toUpperCase());
    });

    // Check for color input support and hide if not supported
    const testInput = document.createElement('input');
    testInput.setAttribute('type', 'color');
    if (testInput.type === 'text') {
        elements.colorPicker.style.display = 'none';
    }

    ['red', 'green', 'blue'].forEach(color => {
        const slider = elements[`${color}Slider`];
        slider.addEventListener('input', () => {
            const r = elements.redSlider.value;
            const g = elements.greenSlider.value;
            const b = elements.blueSlider.value;
            updateColorInputs(rgbToHex(parseInt(r), parseInt(g), parseInt(b))));
        });
    });

    elements.presetPalette.addEventListener('click', (e) => {
        if (e.target.classList.contains('preset')) {
            updateColorInputs(e.target.dataset.color);
        }
    });

    elements.submitGuess.addEventListener('click', () => Game.submitGuess());
    elements.hexInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            Game.submitGuess();
        }
    });

    elements.closeButton.addEventListener('click', hideModal);
    window.addEventListener('click', (e) => {
        if (e.target == elements.modal) {
            hideModal();
        }
    });

    elements.difficulty.addEventListener('change', (e) => {
        Game.changeDifficulty(e.target.value);
    });

    elements.shareButton.addEventListener('click', async () => {
        const state = Game.getState();
        const shareText = generateShareText(state.guesses, state.targetColor, state.attempts, state.solved);
        try {
            await navigator.clipboard.writeText(shareText);
            alert('Share text copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy: ', err);
            alert('Failed to copy share text.');
        }
    });

    elements.instructionsButton.addEventListener('click', () => {
        showModal(
            "How to Play",
            `
            <p>Your goal is to guess the secret hex color code in 6 attempts.</p>
            <h3>How to Play</h3>
            <ol>
                <li><strong>Enter a Guess</strong>: You can enter a color guess in three ways:
                    <ul>
                        <li>Type a 6-digit hex code (e.g., #FF5733) into the text input.</li>
                        <li>Use the RGB sliders to visually mix a color.</li>
                        <li>Click the color swatch to use your browser's native color picker.</li>
                    </ul>
                </li>
                <li><strong>Submit</strong>: Press the "Guess" button or hit Enter to submit your color.</li>
                <li><strong>Analyze Feedback</strong>: After each guess, you'll see feedback for the Red (R), Green (G), and Blue (B) components of the color.
                    <ul>
                        <li><strong>Color Zones</strong>: Each bar's color tells you how close you are.
                            <ul>
                                <li><strong>Green</strong>: Very close (0-15 units away)</li>
                                <li><strong>Yellow</strong>: Close (16-50 units away)</li>
                                <li><strong>Orange</strong>: Far (51-100 units away)</li>
                                <li><strong>Red</strong>: Very far (100+ units away)</li>
                            </ul>
                        </li>
                        <li><strong>Arrows</strong>: An arrow shows if your guess for that component was too high (↓) or too low (↑).</li>
                        <li><strong>Difference</strong>: The number shows the exact numerical difference between your guess and the target for that component.</li>
                    </ul>
                </li>
                <li><strong>Win or Lose</strong>:
                    <ul>
                        <li>You win if you guess the exact color within 6 tries.</li>
                        <li>You lose if you run out of attempts. The correct color will be revealed.</li>
                    </ul>
                </li>
            </ol>
            <p>A new puzzle is available every day!</p>
            <h3>Difficulty Modes</h3>
            <ul>
                <li><strong>Easy</strong>: The target color's R, G, and B values are all multiples of 16.</li>
                <li><strong>Normal</strong>: The default mode. Any valid hex color can be the target.</li>
                <li><strong>Hard</strong>: Once you get a component into the green zone, all your future guesses <em>must</em> keep that component in the green zone.</li>
                <li><strong>Expert</strong>: No directional arrows (↑ ↓) are shown.</li>
            </ul>
            <h3>Pro Tips</h3>
            <ul>
                <li>A good starting guess is middle gray (#808080) to see which direction each component leans.</li>
                <li>Try to isolate one component at a time.</li>
                <li>Pay attention to the numerical difference to fine-tune your next guess.</li>
            </ul>
            `
        );
    });
}
