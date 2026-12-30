# Word Runner

A running game: answer ten questions, train your runner, then race a 5k against friends.

- It is plain HTML and JavaScript with no build step. GitHub Pages serves it from the main branch.
- Progress saves by itself to Supabase. Nobody needs an account: each runner has a personal link.
- `config.js` says which Supabase project to use. Its key is the public one.
- The files in `supabase` create the database. Run them in order, once, in a new project: `setup.sql`, then `02_runner_page.sql`, `03_parkruns_and_questions.sql`, `04_photos.sql`, `05_topics.sql`, `06_challenges.sql`, `07_topic_scores.sql`, `08_copies.sql`, `09_spare_codes.sql`, `10_ultra.sql`, `11_daily.sql`, then `12_admin.sql`.
- When a script changes, raise the `?v=` number on every script line in `index.html`, so phones fetch the new version.
- `.github/workflows/keep-awake.yml` stops the free database going to sleep.
- `admin.html` is the owner's control room, for discounts, reminders and leaderboards. It is locked with a password that is checked in the database. `supabase/12_admin.sql` says how to make a new set-up link.
- `tests` checks the game. Run `node tests/run.js` before every change goes live: it takes about three minutes, and ends with "All good" or a list of what is wrong. The first time, run `npm install` inside `tests`. It also needs Node, Git and Playwright. It cannot reach the real leaderboard.
  - `history.js` makes sure that every player is safe. It opens saves made by playing 18 old versions of the game, moves players between phones through a copy of the online save, and goes from the live version to the new one.
  - `play.js` uses the game in a browser, and `hardness.js` says how hard each challenge should be.
  - After a release that changes what is saved, run `node tests/make-saves.js`, so that players from that version are looked after too. Never make the old saves again.
  - The first lines of `run.js` list the other ways to run it.
