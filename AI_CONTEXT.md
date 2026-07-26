# AI_CONTEXT.md

> Written for AI coding agents, not humans. Read this file in full before touching code.
> Last updated: 2026-07-26 (commit `38954cd`)

---

## 1. Project Identity

- **Name:** THIRTY (repo name: `challenge`)
- **Purpose:** A single-page web app that gives the user one deliberately hard, non-repeatable challenge per day for 30 days (e.g. "read 5 Juz of the Qur'an," "finish a book in a day," "run 10km"), tracks completion (including partial credit) in `localStorage`, and shows visual progress (streak, calendar, confetti) to keep the user motivated.
- **Status:** MVP / prototype. Fully functional, deployed as a static site, no backend, no accounts, no build step. Content (the 30 challenges) is hardcoded and personal to one user — not designed for multi-user or generic reuse yet.

---

## 2. Architecture Snapshot

- **Framework:** None. Vanilla HTML/CSS/JS. No React/Vue/build tool.
- **Runtime:** Static site — any web server or `file://` (some CORS quirks on raw `file://`, see Gotchas). Tested via `python -m http.server`.
- **Package manager:** None. Zero `npm`/`package.json`. Zero dependencies, zero CDN scripts.
- **Important directories:**
  - `/` (repo root) — all source files live flat at root, no `src/`.
  - `assets/` — currently empty, reserved for future images/icons.
- **Database/storage:** None server-side. All user progress persisted client-side in `window.localStorage` under key `thirty_challenge_v2` (see File Map for schema).
- **External services/APIs:** None. No analytics, no auth, no third-party calls.

---

## 3. Current Working State

**Most recently worked on:** Adding partial-progress logging (percent slider + note) and unlocking the calendar so every day (past/today/future) is clickable to preview its challenge text via a modal. This shipped in commit `38954cd`.

**Already completed:**
- Full 30-day challenge dataset (`challenges.js`), written specifically for this user (Qur'an memorization, fitness, discipline, reflection challenges).
- Day-tracking logic based on a `startDate` anchored to first visit (`app.js`), not calendar-fixed — Day 1 is whatever day the user first opens the site.
- Binary "Mark as Done" flow with confetti animation.
- Partial-progress flow: percent slider (5–95%, step 5) + free-text note, editable, upgradable to "Mark Fully Done."
- Streak counter (counts any day with `percent > 0`, not just 100%).
- Stats: fully-completed count, average effort % across the month (drives progress bar), days remaining.
- Calendar grid (30 cells) — all cells clickable regardless of date, showing status (done/partial/missed/upcoming/today) via CSS classes and a detail modal.
- One-time migration path from the old boolean-only schema (`thirty_challenge_v1`) to the current schema (`thirty_challenge_v2`) — see `migrateOldState()` in `app.js`.
- Dark/gold themed responsive UI with CSS-only animations (glow pulse, confetti canvas particle system, card fade-ins, pulsing "today" cell).

**Partially implemented:**
- Nothing mid-implementation. The feature set currently in the repo is complete and working end-to-end.

**Intentionally NOT implemented:**
- No backend, no accounts, no cross-device sync — progress is per-browser only, by design (user explicitly wanted a simple no-signup tool).
- No editing/adding challenges via UI — the 30-day list is a static JS array, edited directly in `challenges.js`.
- No handling for months longer than 30 days or challenge repetition after Day 30 (`currentDay` is clamped to 30; Day 30's card just stays shown).
- No automated tests (no test framework in the repo at all).

---

## 4. Active Problems / TODOs

None currently open/known. The last reported bugs (see Known Gotchas for history) have been fixed and verified in-browser.

If you (the AI agent) are picking this up and the user reports a new issue, prioritize in this order:
1. Anything in `app.js` state logic (`entryFor`, `setEntry`, `currentStreak`, `renderStats`) — this is the most fragile part since it hand-rolls date math and CSS-class-driven UI state.
2. CSS state-selector bugs — see Known Gotchas #1 below, this class of bug has bitten this project before.

---

## 5. Important Decisions (do not reverse without explicit user request)

- **No frameworks, no build step, no dependencies.** User is a non-coder; simplicity and zero-maintenance-surface was an implicit priority. Do not introduce React/bundlers/npm without being asked.
- **No backend / no accounts.** Progress is intentionally local-only. Do not add cloud sync, login, or a database unless the user asks.
- **Day numbering is relative to first visit, not a fixed calendar date.** `startDate` is set to whatever day the user first loads the page (`app.js`, `loadState()`). Do not change this to a fixed start date without confirming — it would break existing users' progress.
- **Partial credit counts toward streak.** Any day with `percent > 0` keeps the streak alive (not just 100%-done days). This was a deliberate product decision after user feedback — don't silently revert to "streak only counts full completion."
- **`localStorage` key is versioned (`thirty_challenge_v2`).** If the data schema changes again, bump to `v3` and add a migration function like `migrateOldState()`, rather than mutating `v2`'s shape in place — this preserves user progress across updates.
- **The 30 challenges are personal/specific content**, not generic placeholder copy (Qur'an-related days, fitness days, etc.). Do not regenerate or genericize this list unless asked.

---

## 6. Environment Requirements

- **Env vars:** None. No `.env` file, no secrets, no API keys anywhere in this repo.
- **Language/runtime versions:** None pinned — plain JS (ES6+, uses `const`/`let`, arrow functions, template literals; targets evergreen browsers). No transpilation.
- **Install:** Nothing to install.
- **Run (local dev):**
  ```bash
  python -m http.server 8934
  ```
  then open `http://localhost:8934/index.html`. (Opening `index.html` directly via `file://` mostly works but the in-app preview tool in past sessions treated `file://` as a static snapshot with CSS/JS not applying — prefer a local HTTP server for testing.)
- **Build:** None — no build step exists.
- **Test:** No automated tests exist. Manual verification = open in browser, click through: mark day done, log partial progress, click future calendar days, confirm confetti/streak/progress bar update.
- **Deploy:** Push to `main` on GitHub, then enable **GitHub Pages** in repo Settings → Pages → source = `main` branch, root folder. (As of last session, the user had not yet confirmed this was turned on — verify before assuming a live URL exists.)

---

## 7. File Map

| File | Description |
|---|---|
| `index.html` | Single page. All DOM structure: header/streak pill, today's-challenge card (with done/partial/showing-form states), progress stats, 30-cell calendar grid, detail modal. Loads `challenges.js` then `app.js`. |
| `app.js` | All logic: `localStorage` load/save/migration, date math (`todayKey`, `daysBetween`), state model (`entryFor`, `setEntry`), streak/stats calculation, rendering functions (`renderToday`, `renderStats`, `renderCalendar`), modal open/close, all event listeners, and the hand-rolled canvas confetti animation. |
| `challenges.js` | Static data only — `CHALLENGES` array of 30 objects: `{ day, category, title, line, quote }`. Edit this file to change challenge content. |
| `styles.css` | All styling and animation (dark theme, gold accents). Contains the today-card state machine via CSS classes (`.not-started`, `.partial`, `.completed`, `.showing-form` on `.today-card`) — see Gotcha #1 before editing. |
| `README.md` | Human-facing project description and run instructions. |
| `assets/` | Empty directory, reserved for future static assets (images/icons). No files currently. |
| `AI_CONTEXT.md` | This file. |
| `docs/PROJECT_MEMORY.md` | Long-term product memory — vision, user, constraints. Read alongside this file. |

---

## 8. Known Gotchas

1. **CSS state-selector scoping bug (fixed, but watch for recurrence).** The `.today-card` has four mutually-exclusive states driven by CSS classes (`not-started` / `partial` / `completed` / `showing-form`). Early implementation used a broad selector like `.today-card.partial .btn-complete { display: none; }` which accidentally hid the *nested* "Mark Fully Done" button (which also has class `.btn-complete`) inside `.partial-state`. Fixed by scoping to direct children: `.today-card.partial > .action-row > .btn-complete`. **If you add new buttons reusing the `.btn-complete` class, make sure state-hiding CSS rules are scoped narrowly (direct child selectors), not by class alone**, or the button will silently disappear in certain states.
2. **`file://` preview quirk.** Testing `index.html` by opening the file directly in some embedded/sandboxed browser previews renders it as a static snapshot — external `<link>`/`<script>` tags don't execute, so it looks unstyled. This is a tooling artifact, not a real bug, but don't be fooled into "fixing" CSS loading — always verify over `http://localhost`.
3. **Confetti animation and automated browser testing.** The confetti particle system uses `requestAnimationFrame` and self-terminates after ~200 frames or when all particles expire. If the browser tab loses focus (e.g. during automated testing/scrolling), rAF throttles heavily and the animation appears to hang for a long real-world time. This is expected browser behavior when backgrounded, not a bug — don't "fix" it by switching to `setInterval` or similar.
4. **Day numbering resets per browser.** Because `startDate` is stored in `localStorage` and set on first visit, clearing browser storage (or opening in a different browser/incognito) resets the user back to "Day 1." This is by design but can look like a bug during testing — always check `localStorage.getItem('thirty_challenge_v2')` before assuming broken state.
5. **No line-ending enforcement.** Git on this machine warns `LF will be replaced by CRLF` on commit (Windows). Harmless, just noise — don't add a `.gitattributes` to "fix" it unless asked.

---

## 9. Git Workflow

- **Current branch:** `main` (also the default/only remote branch; no `develop` or feature-branch convention in use).
- **Uncommitted changes at time of writing:** None — working tree clean as of commit `38954cd`.
- **Pending commits:** None queued.
- **Convention observed:** Direct commits to `main`, no PR workflow, descriptive multi-line commit messages (summary line + blank line + short rationale). Push directly to `origin/main` after each change. No CI/CD configured.

---

## 10. AI Resume Instructions

If you are an AI agent picking up this project fresh:

1. **Read this file (`AI_CONTEXT.md`) fully first**, then read `docs/PROJECT_MEMORY.md` for product-level context (why this exists, who it's for).
2. **Inspect the files in the File Map above**, in this order: `index.html` → `app.js` → `challenges.js` → `styles.css`. That's the entire codebase — you can hold all of it in context at once (~40KB total across 4 files).
3. **Check `git status` and `git log --oneline -10`** to confirm nothing has changed since this file was last updated (see the "Last updated" commit hash at the top of this file).
4. **There is no open TODO list right now** (Section 4 is empty). If the user hasn't given you a new task yet, ask what they want — don't invent work.
5. **Before making changes:** re-read Section 5 (Important Decisions) so you don't accidentally undo a deliberate product choice (e.g. adding a backend, changing streak logic, genericizing the challenge content).
6. **Before shipping:** actually open the page in a browser and click through the flow (mark done, log partial, preview a future day) — this project has no automated tests, so manual verification in-browser is the only safety net. Serve via `python -m http.server`, not raw `file://`.
7. **After a working change:** commit directly to `main` with a descriptive message and push, matching the existing commit style (see `git log`).
