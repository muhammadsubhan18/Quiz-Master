# QuizMaster

A premium quiz web app built for the **CraftClash Tech – Web Development Internship, Batch 01**.

HTML5, CSS3 and vanilla JavaScript only. No React, Bootstrap, Tailwind or other frontend framework. All data stays in the browser with LocalStorage.

## Run it

```sh
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # static build in dist/
npm run preview
```

The app needs no backend, database or API key.

## What is in it

- **Home page**: poster hero with animated headline, rotating badge, scrolling ticker, floating cards, mouse 3D tilt, feature cards, searchable categories, daily challenge, question of the day, personal best, achievement tracker and footer.
- **Quiz**: 15 questions / 15 minutes by default, four options, one at a time, forward-only navigation, progress bar, countdown, automatic submit at zero, 50:50, bookmarks, keyboard shortcuts.
- **Results**: animated score counter, circular accuracy ring, correct / incorrect / unanswered counts, time taken, badges, per-question timing chart, review, PDF report, share card, retry incorrect, restart, home.
- **Review**: filter by all / correct / incorrect / skipped. Every row shows the chosen answer, the correct answer, the explanation, the time spent and a bookmark toggle.
- **History dashboard**: tiles, accuracy trend line, full attempt list with a review button. Every attempt is stored locally and duplicates are rejected by attempt id.

### Features, mapped to the brief

| # | Feature | Where |
|---|---|---|
| 1–18 | Start screen, instructions, MCQs, four options, one at a time, selection, next, progress, timer, auto-submit, scoring, results, restart, full reset | Setup modal + quiz + result screens |
| 1–10 added | Topic focus, difficulty, 50:50, bookmarks, sound, keyboard, personal best, badges, confetti, review filters | Setup, quiz, result, review |
| 11–30 added | Daily challenge, streak, difficulty recommendation, explanation panel, per-question timing, history, trend chart, smart retry, skipped review, custom length, timer presets, question of the day, profile, theme switcher, category search, difficulty labels, achievement progress, share card, PDF report, celebration | Home, quiz, result, review, history, profile |

Sound effects are synthesised with the Web Audio API, so there are no audio files to load.
The PDF uses jsPDF from a CDN. If it cannot load, the app opens the browser print dialog with the same black-and-gold report so the user can still save a PDF.

## Structure

```
index.html
css/
  style.css        core design, screens, modals, print report
  responsive.css   laptop, tablet and mobile rules
js/
  app.js           screens, home, setup, daily, profile, events
  questions.js     question bank + seeded random quiz builder
  quiz.js          quiz engine and quiz screen
  timer.js         countdown timer
  results.js       results, review, achievements, charts, PDF, share card
  experience.js    theme, sound, popup, confetti, tilt, share helpers
  storage.js       LocalStorage reads and writes
public/favicon.svg
netlify.toml
```

### LocalStorage keys

All are prefixed with `qm.`:

- `qm.prefs` — name, category, difficulty, sound, theme
- `qm.history` — last 40 attempts with answers and timings
- `qm.best` — best percentage
- `qm.achievements` — unlocked badge ids
- `qm.streak` — current streak, best streak, last day
- `qm.bookmarks` — saved question ids
- `qm.daily` — daily challenge completion per date
- `qm.qotd` — question of the day answer per date

Corrupt or missing values fall back to safe defaults.

## Design

- Black canvas, cream editorial panels, premium gold accent. No gold outline around the hero or headings.
- Playfair Display for display type, Inter for UI text.
- Responsive at desktop, laptop, tablet and mobile widths.
- `prefers-reduced-motion` disables confetti, tilt, marquee and long transitions.

## Deploy to Netlify

`netlify.toml` is configured: build command `npm run build`, publish directory `dist`.

1. Push the repository to GitHub.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Netlify reads `netlify.toml`. Confirm the site.

Or from the CLI:

```sh
npm run build
npx netlify deploy --prod --dir=dist
```

The live deploy step needs the owner's Netlify login, so it is not run by the build itself.

## Test checklist used

Homepage navigation, setup validation, random order, category and difficulty filters, answer selection, next-button validation popup, final-question finish, timer display and expiry, scoring, review filters, PDF, share fallback, history persistence, restart reset, keyboard shortcuts, sound and theme toggles, mobile layout.
