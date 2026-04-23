# Health & Habit Tracker

A simple, local-first web app to log **physical health**, **mental health**, **sleep**, **emotions**, and **daily activities** with one tap per field. Nothing is sent to a server; data stays in your browser.

## Quick start

1. Open `index.html` in a modern browser (Chrome, Edge, Firefox, Safari).
2. Use the **date** control to switch days.
3. Tap pills, chips, moods, or the movement toggle — each change saves automatically.

## What you can track

| Area | Controls |
|------|-----------|
| Physical | Energy (1–5), “Did meaningful movement” toggle |
| Mental | Focus / clarity (1–5), Calm (1–5) |
| Sleep | Hours band (`<5` … `8+`), Quality (1–5) |
| Emotions | Mood: Great → Rough (tap again to clear) |
| Activities | Multi-select chips (workout, deep work, social, etc.) |

## Data & backup

- Stored in **localStorage** under the key `habitTracker.v1`.
- Use **Export JSON** to download a backup file.
- Use **Import JSON** to restore from a file (replaces in-memory store; save is triggered after a successful import).

## Files

- `index.html` — page structure  
- `styles.css` — layout and theme  
- `app.js` — state, UI, persistence  

## Customizing

Edit `app.js`: constants `ACTIVITY_TAGS`, `MOODS`, `SLEEP_HOURS`, and scale behavior are easy to adjust. Styling lives in `styles.css`.
