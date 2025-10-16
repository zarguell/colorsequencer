const PROXIMITY_THRESHOLDS = {
    green: 15,
    yellow: 50,
    orange: 100,
};

function hexToRgb(hex) {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);

    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    let max = Math.max(r, g, b);
    let min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0; // achromatic
    } else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
}

function isAestheticallyPleasing(r, g, b) {
    const { s, l } = rgbToHsl(r, g, b);
    return s > 40 && l >= 20 && l <= 80;
}

function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
}

function calculateFeedback(guessHex, targetHex) {
    const guessRgb = hexToRgb(guessHex);
    const targetRgb = hexToRgb(targetHex);

    const feedback = {
        r: getComponentFeedback(guessRgb.r, targetRgb.r),
        g: getComponentFeedback(guessRgb.g, targetRgb.g),
        b: getComponentFeedback(guessRgb.b, targetRgb.b),
    };

    return feedback;
}

function getComponentFeedback(guess, target) {
    const diff = Math.abs(guess - target);
    let zone = 'red';
    if (diff <= PROXIMITY_THRESHOLDS.green) {
        zone = 'green';
    } else if (diff <= PROXIMITY_THRESHOLDS.yellow) {
        zone = 'yellow';
    } else if (diff <= PROXIMITY_THRESHOLDS.orange) {
        zone = 'orange';
    }

    let arrow = '';
    if (diff > 0) {
        arrow = guess < target ? '↑' : '↓';
    }

    return {
        diff,
        zone,
        arrow,
        value: guess
    };
}
