/**
 * Background Service Worker - Dynamic Moon Phase Icon
 */

// Synodic month length in days
const SYNODIC_MONTH = 29.530588853;

// Known new moon reference: January 6, 2000 at 18:14 UTC
const REFERENCE_NEW_MOON = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));

/**
 * Calculate the moon phase fraction (0-1) for a given date
 */
function getPhaseFraction(date = new Date()) {
    const daysSinceReference = (date.getTime() - REFERENCE_NEW_MOON.getTime()) / (1000 * 60 * 60 * 24);
    const cycles = daysSinceReference / SYNODIC_MONTH;
    const fraction = cycles % 1;
    return fraction < 0 ? fraction + 1 : fraction;
}

/**
 * Draw moon phase icon on an OffscreenCanvas
 * Uses pixel-by-pixel calculation for accuracy
 */
function drawMoonIcon(size, phaseFraction) {
    const canvas = new OffscreenCanvas(size, size);
    const ctx = canvas.getContext('2d');

    const center = size / 2;
    const radius = size / 2 - 1;

    // Get image data to manipulate pixels directly
    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    const litColor = { r: 254, g: 252, b: 215 };      // #fefcd7
    const shadowColor = { r: 26, g: 26, b: 46 };      // #1a1a2e

    // Phase determines the terminator position
    // Phase 0 or 1 = new moon (all shadow)
    // Phase 0.5 = full moon (all lit)
    // Waxing (0-0.5): lit on right side
    // Waning (0.5-1): lit on left side

    // Handle edge cases: very close to new moon or full moon
    const newMoonThreshold = 0.02;
    const fullMoonThreshold = 0.02;

    const isNewMoon = phaseFraction < newMoonThreshold || phaseFraction > (1 - newMoonThreshold);
    const isFullMoon = Math.abs(phaseFraction - 0.5) < fullMoonThreshold;

    const isWaxing = phaseFraction <= 0.5;

    // Calculate terminator curve factor
    // This determines how much the terminator bulges
    // cos(phase * 2π) gives us: 1 at new moon, -1 at full moon
    let curve = Math.cos(phaseFraction * 2 * Math.PI);

    // Snap to edges for new/full moon to avoid artifacts
    if (isNewMoon) curve = 1.01;  // Push terminator past right edge (all shadow)
    if (isFullMoon) curve = -1.01; // Push terminator past left edge (all lit)

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const dx = x - center;
            const dy = y - center;
            const distSq = dx * dx + dy * dy;

            // Check if inside moon circle
            if (distSq <= radius * radius) {
                // Normalize x position: -1 (left edge) to 1 (right edge)
                const normalizedX = dx / radius;

                // The terminator is an ellipse. At any y-position, calculate
                // the x-position of the terminator
                // For a perfect sphere, the terminator x = curve * sqrt(1 - (y/r)^2)
                const normalizedY = dy / radius;
                const sphereFactor = Math.sqrt(Math.max(0, 1 - normalizedY * normalizedY));
                const terminatorX = curve * sphereFactor;

                // Determine if this pixel is lit
                let isLit;
                if (isWaxing) {
                    // Waxing: lit portion is to the RIGHT of the terminator
                    isLit = normalizedX > terminatorX;
                } else {
                    // Waning: lit portion is to the LEFT of the terminator
                    isLit = normalizedX < terminatorX;
                }

                const idx = (y * size + x) * 4;
                if (isLit) {
                    // Add slight shading based on position for 3D effect
                    const shade = 1 - (distSq / (radius * radius)) * 0.15;
                    data[idx] = Math.round(litColor.r * shade);
                    data[idx + 1] = Math.round(litColor.g * shade);
                    data[idx + 2] = Math.round(litColor.b * shade);
                } else {
                    data[idx] = shadowColor.r;
                    data[idx + 1] = shadowColor.g;
                    data[idx + 2] = shadowColor.b;
                }
                data[idx + 3] = 255; // Alpha
            }
        }
    }

    ctx.putImageData(imageData, 0, 0);
    return imageData;
}

/**
 * Update the extension icon to show current moon phase
 */
async function updateIcon() {
    const phaseFraction = getPhaseFraction();

    // Generate icons at required sizes
    const icon16 = drawMoonIcon(16, phaseFraction);
    const icon32 = drawMoonIcon(32, phaseFraction);
    const icon48 = drawMoonIcon(48, phaseFraction);
    const icon128 = drawMoonIcon(128, phaseFraction);

    // Set the icon
    await chrome.action.setIcon({
        imageData: {
            16: icon16,
            32: icon32,
            48: icon48,
            128: icon128
        }
    });

    console.log('Moon icon updated. Phase fraction:', phaseFraction.toFixed(3));
}

console.log('Moon Phase service worker starting...');

// Update icon when service worker starts
updateIcon().then(() => {
    console.log('Initial icon update complete');
}).catch(err => {
    console.error('Icon update failed:', err);
});

// Update icon every hour (moon phase changes slowly)
chrome.alarms.create('updateMoonIcon', { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'updateMoonIcon') {
        console.log('Alarm triggered, updating icon...');
        updateIcon();
    }
});

// Also update when extension is installed or updated
chrome.runtime.onInstalled.addListener(() => {
    console.log('Extension installed/updated, updating icon...');
    updateIcon();
});
