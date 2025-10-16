const STORAGE_KEYS = {
    STATE: 'colorSequencer',
    STATS: 'colorSequencerStats',
    SETTINGS: 'colorSequencerSettings',
    };
}

function isLocalStorageAvailable() {
    try {
        const test = 'test';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

function saveGameState(state) {
    localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(state));
}

function loadGameState() {
    const stateJSON = localStorage.getItem(STORAGE_KEYS.STATE);
    return stateJSON ? JSON.parse(stateJSON) : null;
}

function saveStats(stats) {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
}

function loadStats() {
    const statsJSON = localStorage.getItem(STORAGE_KEYS.STATS);
    return statsJSON ? JSON.parse(statsJSON) : {
        played: 0,
        won: 0,
        currentStreak: 0,
        maxStreak: 0,
        guessDistribution: {}
    };
}

function saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

function loadSettings() {
    const settingsJSON = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return settingsJSON ? JSON.parse(settingsJSON) : {
        difficulty: 'normal',
        theme: 'dark'
    };
}
