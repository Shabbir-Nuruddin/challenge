# PROJECT_MEMORY.md

> Long-term product memory. This file should change rarely — only when the vision, audience,
> or core constraints actually shift. Day-to-day implementation state belongs in `/AI_CONTEXT.md`, not here.

---

## Vision

A self-accountability tool for one specific person, not a generic productivity app. The core belief behind it: motivation comes from visible proof of progress (a filling bar, an unbroken streak, a green calendar) plus challenges hard enough to actually mean something — not habit-tracker checkboxes for trivial tasks.

The challenges are deliberately not "drink more water" or "meditate 5 minutes" — they're single-day, high-effort undertakings (finish a book in a day, complete 5 Juz of Qur'an, run 10km, go a full day without complaining) meant to build character and discipline through difficulty, not convenience.

## Target User

One user, building this for themselves:
- Not a professional coder — directs the product, doesn't review code or diffs. Explanations of any change should be in plain, product-level terms ("you'll now see a slider" not "added a percent field to the state object").
- Currently a student preparing to leave for university (international/away from family) within weeks of this app's creation. Personal context that shaped this app: wants to build discipline and consistency *before* a major life transition, partly as a way to feel more prepared and in control.
- Religiously observant (Muslim) — several existing challenges reference Qur'an memorization/recitation and Islamic practice specifically. This is core to the user's identity and motivation, not incidental theming. Do not strip or genericize the religious content unless explicitly asked.
- Values honesty over vanity metrics — this is why partial-credit logging exists: the user explicitly asked for a way to record "I only got 3 of 5 done" rather than being forced into a false binary. Product philosophy: **effort should be recorded truthfully, not inflated or hidden.**

## Business Constraints

- No monetization. Not a commercial product, not intended for other users, no analytics/tracking, no ads.
- No cost tolerance for infrastructure — must remain a free static site (GitHub Pages), no paid backend, no paid APIs.
- Privacy: all data stays in the user's own browser. No server ever sees their progress. This is a constraint to preserve, not just a current implementation detail.

## Naming Decisions

- Product/site name: **"THIRTY"** — refers to the 30-day cycle. Keep this name unless the user explicitly renames it.
- `localStorage` key prefix: `thirty_challenge_v{n}` — versioned so future schema changes don't silently corrupt or lose existing user progress. Always bump the version number on breaking schema changes and provide a migration path from the previous version (pattern already established in `app.js` via `migrateOldState()`).

## UI Conventions

- **Palette:** near-black background (`#0a0a0d`), gold/amber accent (`#f2b544` / `#ffd97a`) as the primary "energy" color, green (`#4ade80`) reserved specifically for full completion, red-ish (`#f87171` tones) reserved specifically for missed days. Don't introduce new accent colors casually — the palette is deliberately restrained.
- **Tone of copy:** short, motivational, second-person, no corporate/productivity-app jargon. Lines like "You showed up. That's the whole game." and "Done. That's who you are now." set the tone — direct, a little intense, never cutesy or emoji-heavy.
- **Interaction pattern:** every state change (marking done, logging partial, editing) should feel rewarding, not administrative — this is why confetti exists on completion and why the progress bar animates rather than jumping.
- **Honesty over gamification tricks:** no fake streak-freezes, no paid streak-repair, no guilt-shaming copy for missed days (missed days are shown neutrally, not punished).

## Roadmap (aspirational, not committed)

Nothing is currently scheduled. Ideas that have come up in conversation but were NOT requested as work yet — do not build these unprompted:
- Possible future: letting the user edit/add their own challenges through the UI instead of editing `challenges.js` directly.
- Possible future: an optional export/backup of progress (e.g. download as JSON) since progress is currently trapped in one browser's `localStorage` with no recovery if it's cleared.
- Possible future: cycles beyond Day 30 (what happens when the user finishes the month and wants to keep going) — currently undefined behavior, capped at Day 30.

None of the above should be built speculatively. Wait for the user to ask.
