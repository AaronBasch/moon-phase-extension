# Moon Phase Extension

A Chrome extension that displays the current moon phase with a dynamic icon that updates to show real-time lunar illumination.

## Features

- Dynamic toolbar icon showing current moon phase
- Detailed popup with phase name and illumination percentage
- Moon age (days since new moon)
- Upcoming phase dates (next full moon, new moon, quarters)
- Date picker to view moon phase for any date
- Dark space-themed UI

## Local Setup

1. Clone this repository:
   ```bash
   git clone https://github.com/AaronBasch/moon-phase-extension.git
   ```

2. Open Chrome and navigate to:
   ```
   chrome://extensions
   ```

3. Enable **Developer mode** (toggle in top-right corner)

4. Click **Load unpacked**

5. Select the cloned `moon-phase-extension` folder

6. The moon icon should appear in your toolbar. Click it to view the full dashboard.

### Updating After Changes

1. Make your code changes
2. Go to `chrome://extensions`
3. Click the refresh icon on the Moon Phase extension card

## File Structure

```
moon-phase-extension/
├── manifest.json    # Extension configuration
├── index.html       # Popup HTML
├── styles.css       # Dark theme styling
├── moon.js          # Lunar phase calculations
├── app.js           # Popup application logic
├── background.js    # Service worker for dynamic icon
└── icons/
    ├── icon16.png   # Toolbar icon
    ├── icon48.png   # Extensions page icon
    └── icon128.png  # Chrome Web Store icon
```

## How It Works

Moon phases are calculated using the synodic month (29.53 days) from a known new moon reference date. The extension uses standard astronomical algorithms to determine:

- Current phase fraction (0 = new moon, 0.5 = full moon)
- Illumination percentage
- Phase name (New Moon, Waxing Crescent, First Quarter, etc.)
- Upcoming phase dates

The toolbar icon is rendered dynamically using an OffscreenCanvas in the background service worker, updating every hour.

## TODO: Publishing to Chrome Web Store

To make this extension publicly available:

- [ ] **Create Developer Account**
  - Register at [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
  - Pay one-time $5 registration fee

- [ ] **Prepare Store Assets**
  - [ ] Create 128x128 icon (high quality)
  - [ ] Create at least one screenshot (1280x800 or 640x400)
  - [ ] Write store description (detailed features, what it does)
  - [ ] Create promotional images (optional but recommended):
    - Small promo tile: 440x280
    - Large promo tile: 920x680
    - Marquee promo tile: 1400x560

- [ ] **Package Extension**
  - Zip all extension files (excluding .git folder, README, etc.)
  - Or use: `zip -r moon-phase-extension.zip . -x "*.git*" -x "README.md"`

- [ ] **Submit for Review**
  - Upload zip to Developer Dashboard
  - Fill in store listing details
  - Select category (Productivity or Fun)
  - Set visibility (Public/Unlisted)
  - Submit for review

- [ ] **Post-Publish**
  - Review typically takes 1-3 business days
  - Address any rejection feedback if needed
  - Monitor reviews and ratings
  - Update extension as needed (increment version in manifest.json)

## License

MIT
