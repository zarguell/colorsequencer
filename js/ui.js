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
};

import { hexToRgb, rgbToHex, calculateFeedback } from './feedback.js';
import { MAX_ATTEMPTS } from './game.js';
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
}
