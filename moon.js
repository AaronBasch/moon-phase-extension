/**
 * Moon Phase Calculator
 * Based on synodic month calculations from a known new moon reference date
 */

const MoonPhase = (function() {
    // Synodic month length in days (average time between new moons)
    const SYNODIC_MONTH = 29.530588853;

    // Known new moon reference: January 6, 2000 at 18:14 UTC
    const REFERENCE_NEW_MOON = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));

    // Phase names and their ranges (in fraction of cycle, 0-1)
    const PHASES = [
        { name: 'New Moon', start: 0, end: 0.0625 },
        { name: 'Waxing Crescent', start: 0.0625, end: 0.1875 },
        { name: 'First Quarter', start: 0.1875, end: 0.3125 },
        { name: 'Waxing Gibbous', start: 0.3125, end: 0.4375 },
        { name: 'Full Moon', start: 0.4375, end: 0.5625 },
        { name: 'Waning Gibbous', start: 0.5625, end: 0.6875 },
        { name: 'Last Quarter', start: 0.6875, end: 0.8125 },
        { name: 'Waning Crescent', start: 0.8125, end: 0.9375 },
        { name: 'New Moon', start: 0.9375, end: 1 }
    ];

    /**
     * Calculate the moon age (days since last new moon) for a given date
     * @param {Date} date - The date to calculate for
     * @returns {number} Days since last new moon
     */
    function getMoonAge(date) {
        const daysSinceReference = (date.getTime() - REFERENCE_NEW_MOON.getTime()) / (1000 * 60 * 60 * 24);
        const cycles = daysSinceReference / SYNODIC_MONTH;
        const age = (cycles % 1) * SYNODIC_MONTH;
        return age < 0 ? age + SYNODIC_MONTH : age;
    }

    /**
     * Get the phase fraction (0-1) for a given date
     * @param {Date} date - The date to calculate for
     * @returns {number} Phase fraction (0 = new moon, 0.5 = full moon)
     */
    function getPhaseFraction(date) {
        const age = getMoonAge(date);
        return age / SYNODIC_MONTH;
    }

    /**
     * Get the phase name for a given date
     * @param {Date} date - The date to calculate for
     * @returns {string} Name of the current phase
     */
    function getPhaseName(date) {
        const fraction = getPhaseFraction(date);
        for (const phase of PHASES) {
            if (fraction >= phase.start && fraction < phase.end) {
                return phase.name;
            }
        }
        return 'New Moon';
    }

    /**
     * Calculate illumination percentage
     * Uses cosine function to model illumination across the cycle
     * @param {Date} date - The date to calculate for
     * @returns {number} Illumination percentage (0-100)
     */
    function getIllumination(date) {
        const fraction = getPhaseFraction(date);
        // Illumination follows a cosine curve: 0 at new moon, 100 at full moon
        const illumination = (1 - Math.cos(2 * Math.PI * fraction)) / 2;
        return Math.round(illumination * 100);
    }

    /**
     * Find the next occurrence of a specific phase
     * @param {Date} fromDate - Starting date
     * @param {number} targetFraction - Target phase fraction (0=new, 0.25=first quarter, 0.5=full, 0.75=last quarter)
     * @returns {Date} Date of the next occurrence
     */
    function getNextPhaseDate(fromDate, targetFraction) {
        const currentFraction = getPhaseFraction(fromDate);
        let daysUntil;

        if (currentFraction < targetFraction) {
            daysUntil = (targetFraction - currentFraction) * SYNODIC_MONTH;
        } else {
            daysUntil = (1 - currentFraction + targetFraction) * SYNODIC_MONTH;
        }

        const nextDate = new Date(fromDate.getTime() + daysUntil * 24 * 60 * 60 * 1000);
        return nextDate;
    }

    /**
     * Get dates for upcoming major phases
     * @param {Date} fromDate - Starting date
     * @returns {Object} Object with dates for new, first quarter, full, and last quarter moons
     */
    function getUpcomingPhases(fromDate) {
        return {
            newMoon: getNextPhaseDate(fromDate, 0),
            firstQuarter: getNextPhaseDate(fromDate, 0.25),
            fullMoon: getNextPhaseDate(fromDate, 0.5),
            lastQuarter: getNextPhaseDate(fromDate, 0.75)
        };
    }

    /**
     * Get complete moon phase data for a given date
     * @param {Date} date - The date to calculate for (defaults to now)
     * @returns {Object} Complete moon phase information
     */
    function getMoonData(date = new Date()) {
        const age = getMoonAge(date);
        const fraction = getPhaseFraction(date);
        const phaseName = getPhaseName(date);
        const illumination = getIllumination(date);
        const upcoming = getUpcomingPhases(date);

        return {
            date: date,
            age: age,
            phaseFraction: fraction,
            phaseName: phaseName,
            illumination: illumination,
            upcoming: upcoming,
            isWaxing: fraction < 0.5,
            isWaning: fraction >= 0.5
        };
    }

    // Public API
    return {
        getMoonAge,
        getPhaseFraction,
        getPhaseName,
        getIllumination,
        getNextPhaseDate,
        getUpcomingPhases,
        getMoonData,
        SYNODIC_MONTH
    };
})();
