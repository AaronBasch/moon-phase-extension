/**
 * Moon Phase Dashboard - Main Application
 */

(function() {
    // DOM Elements
    const moonShadow = document.getElementById('moon-shadow');
    const phaseName = document.getElementById('phase-name');
    const illumination = document.getElementById('illumination');
    const moonAge = document.getElementById('moon-age');
    const nextFull = document.getElementById('next-full');
    const nextNew = document.getElementById('next-new');
    const nextFirstQuarter = document.getElementById('next-first-quarter');
    const nextLastQuarter = document.getElementById('next-last-quarter');
    const currentDateEl = document.getElementById('current-date');
    const datePicker = document.getElementById('date-picker');
    const todayBtn = document.getElementById('today-btn');

    // Current selected date
    let selectedDate = new Date();

    /**
     * Generate SVG path for moon shadow based on phase
     * Creates an accurate representation of lunar illumination
     * @param {number} phaseFraction - Phase fraction (0-1)
     * @returns {string} SVG path data
     */
    function generateMoonShadowPath(phaseFraction) {
        const cx = 100;  // Center x
        const cy = 100;  // Center y
        const r = 90;    // Radius

        // Normalize phase to 0-1
        const phase = phaseFraction % 1;

        // New moon (fully dark)
        if (phase < 0.01 || phase > 0.99) {
            return `M ${cx - r} ${cy}
                    A ${r} ${r} 0 1 1 ${cx - r} ${cy + 0.01}
                    Z`;
        }

        // Full moon (fully lit) - no shadow
        if (phase > 0.49 && phase < 0.51) {
            return '';
        }

        // Calculate the terminator curve
        // The terminator is the line between light and dark
        // It appears as an ellipse when viewed from Earth

        let sweepFlag, startX, endX;

        // Determine which side is in shadow based on phase
        if (phase < 0.5) {
            // Waxing: shadow on the left, light growing from right
            // Phase 0 = full shadow, phase 0.5 = no shadow
            const shadowAmount = 1 - (phase * 2);  // 1 to 0 as phase goes 0 to 0.5

            // The terminator ellipse width varies with phase
            const terminatorRx = Math.abs(Math.cos(phase * Math.PI * 2)) * r;

            // Shadow covers the left portion
            // Start at top of moon, go down left side, then curve back
            const leftEdge = cx - r;
            const terminatorX = cx - (r * Math.cos(phase * Math.PI));

            return `M ${cx} ${cy - r}
                    A ${r} ${r} 0 0 0 ${cx} ${cy + r}
                    A ${terminatorRx} ${r} 0 0 ${phase < 0.25 ? 0 : 1} ${cx} ${cy - r}
                    Z`;
        } else {
            // Waning: shadow on the right, light shrinking from left
            // Phase 0.5 = no shadow, phase 1 = full shadow
            const shadowAmount = (phase - 0.5) * 2;  // 0 to 1 as phase goes 0.5 to 1

            const terminatorRx = Math.abs(Math.cos(phase * Math.PI * 2)) * r;

            // Shadow covers the right portion
            return `M ${cx} ${cy - r}
                    A ${r} ${r} 0 0 1 ${cx} ${cy + r}
                    A ${terminatorRx} ${r} 0 0 ${phase > 0.75 ? 0 : 1} ${cx} ${cy - r}
                    Z`;
        }
    }

    /**
     * Format a date for display
     * @param {Date} date - Date to format
     * @returns {string} Formatted date string
     */
    function formatDate(date) {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    /**
     * Format a date for the full display (Today: ...)
     * @param {Date} date - Date to format
     * @returns {string} Formatted date string
     */
    function formatFullDate(date) {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    }

    /**
     * Check if two dates are the same day
     * @param {Date} date1
     * @param {Date} date2
     * @returns {boolean}
     */
    function isSameDay(date1, date2) {
        return date1.getFullYear() === date2.getFullYear() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getDate() === date2.getDate();
    }

    /**
     * Update the entire dashboard with moon data
     */
    function updateDashboard() {
        const moonData = MoonPhase.getMoonData(selectedDate);

        // Update moon shadow visualization
        const shadowPath = generateMoonShadowPath(moonData.phaseFraction);
        moonShadow.setAttribute('d', shadowPath);

        // Update phase info
        phaseName.textContent = moonData.phaseName;
        illumination.textContent = `${moonData.illumination}% Illuminated`;

        // Update moon details
        moonAge.textContent = `${moonData.age.toFixed(1)} days`;
        nextFull.textContent = formatDate(moonData.upcoming.fullMoon);
        nextNew.textContent = formatDate(moonData.upcoming.newMoon);
        nextFirstQuarter.textContent = formatDate(moonData.upcoming.firstQuarter);
        nextLastQuarter.textContent = formatDate(moonData.upcoming.lastQuarter);

        // Update current date display
        const today = new Date();
        const isToday = isSameDay(selectedDate, today);
        currentDateEl.textContent = isToday
            ? `Today: ${formatFullDate(selectedDate)}`
            : formatFullDate(selectedDate);

        // Update date picker value
        datePicker.value = selectedDate.toISOString().split('T')[0];
    }

    /**
     * Initialize the application
     */
    function init() {
        // Set initial date picker value
        datePicker.value = selectedDate.toISOString().split('T')[0];

        // Date picker change handler
        datePicker.addEventListener('change', function() {
            const parts = this.value.split('-');
            selectedDate = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
            updateDashboard();
        });

        // Today button handler
        todayBtn.addEventListener('click', function() {
            selectedDate = new Date();
            updateDashboard();
        });

        // Initial update
        updateDashboard();
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
