# Word Runner

Real players have weeks of progress in this game. Anything pushed to `main` goes live for them within a minute.

- Never push new work straight to `main`. Push it to a branch, wait until the GitHub check "All tests passed" is green for that commit, ask the owner, and then fast-forward `main` to the same commit.
- The game is in `src`. `game.js` is made from it by `node tests/run.js build`, and never changed by hand. Every other test command builds it first. Commit both.
- What a file in `src` needs while the page opens must come from a file that does not need it back. Things that have to happen in an order go in `src/main.js`.
- If a test fails, find out why. Do not loosen a test, remake `tests/saves.json` or run `freeze` just to make it pass.
- When a script or a style file changes, raise the `?v=` number on every script and style line in `index.html` and `admin.html`.
- When a voice or a song changes, raise its own `?v=` number in `src/sound`. Phones keep the old one for ever otherwise.
- Run `node tests/run.js tidy` before each commit. It lays out the code, and lists mistakes and names that nothing uses.
- Something new in a save goes in `SAVE` in `src/core/saves.js`, with what happens to it when two copies meet. Never make a rule there stricter: a save that is refused is a player who loses everything.
- New things that are saved, won or bought need a test in `tests/history`. Sums and rules in `src/core` need one in `tests/core`, which takes a few seconds: `node tests/run.js core`.
- A new challenge has an entry in `CHALLENGE` in `challenges.js` (with its `rating`, for how hard it is), one in `PLAY` in `src/challenges/play.js`, a folder in `src/challenges`, and its harder level in `src/core/master.js` and `src/challenges/master/rules.js`. Its pages are built with `src/challenges/steps.js` and its party with `startParty`, so do not write out the paying, the buttons or the prize again. The lists in the game are made from those, so do not write out a list of challenges anywhere else.
- A new challenge goes in the lists in `tests/pages.spec.js`, `tests/sessions/kit.js` and `tests/hardness.spec.js`. The first one then finds every place in the game that it is missing from.
- The tests must reach the share of functions in `tests/coverage.js`. Raise that number when it goes up. Do not lower it.
- To change the database, add a new numbered file in `supabase`. Never change an old one, or `supabase/functions.sql`, which is made from the others. A new file does nothing until the owner runs it, so the game has to go on working without it.
- The repository is public: no personal details in code, tests or commit messages.
