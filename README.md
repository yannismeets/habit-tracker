# Habit Tracker v0.1

A responsive, English-language habit tracker prototype. No external dependencies, accounts, analytics or advertisements.

## Run
Open the separate `HabitTracker-preview.html` file in a desktop browser for a standalone demo. For the installable PWA, host the files in this folder together at a stable HTTPS URL. The `index.html` file is the entry point. For local development with Python installed: `python -m http.server 8000`, then open `http://localhost:8000`.

On iPhone, once hosted, open the URL in Safari and use Share > Add to Home Screen. Installation and service worker behavior still require device testing. The standalone preview is not an installable PWA.

## Features
- Morning, General and Evening categories; create and edit habits.
- Weekday schedules, effective tomorrow when edited; archive effective tomorrow.
- Individual and perfect-day streaks, best records, history corrections, calendar, heatmap and consistency statistics.
- Light, dark and system theme; local data, JSON backup/restore and CSV export.
- Demo mode contains fictional entries; Start fresh clears them. New habits start today. Renaming or recategorizing a habit changes its historical display label, not its check-ins.

## Data and limitations
Data is stored using localStorage, with schema version 1. Browser data can be cleared or lost. Export JSON backups regularly. Data does not sync across browsers, devices or origins. Export from the preview and import into a hosted app to migrate. Do not rely on this prototype for two years of irreplaceable data until persistence, migration, and iPhone installation have been validated. No password or cloud server is needed. A stable HTTPS host is required for the service worker and installability.

Prototype uses plain HTML/CSS/JavaScript intentionally, avoiding package installation. React/TypeScript and IndexedDB were originally proposed and can be evaluated for the next version. Never Miss Twice is planned, not implemented. General streak stays unchanged on days with no scheduled habits. Today's pending habits do not break a streak until the next date. Statistics include today's partial progress. Archive keeps historical data. Historical check-ins can be corrected without restriction in this prototype.

## Validation
JavaScript syntax checked; Node VM tests passed for streaks, missed and pending days, schedule history, archive, backup validation, CSV and empty state. Chromium mobile-size interaction tests passed with simulated storage. Real browser navigation was blocked by the test environment, so actual browser persistence, import/export interaction, offline installation and iPhone behavior were not verified.

## Next
Choose a stable deployment URL, test on actual iPhone/desktop, verify persistent storage and backup restore, then refine appearance and implement optional Never Miss Twice with strict perfect-day counting.
