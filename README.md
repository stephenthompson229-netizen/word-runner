# Word Runner

A running game: answer ten questions, train your runner, then race a 5k against friends.

- It is plain HTML and JavaScript with no build step. GitHub Pages serves it from the main branch.
- Progress saves by itself to Supabase. Nobody needs an account: each runner has a personal link.
- `config.js` says which Supabase project to use. Its key is the public one.
- The files in `supabase` create the database. Run them in order, once, in a new project: `setup.sql`, then `02_runner_page.sql`, `03_parkruns_and_questions.sql`, `04_photos.sql`, `05_topics.sql`, `06_challenges.sql`, `07_topic_scores.sql`, `08_copies.sql`, `09_spare_codes.sql`, `10_ultra.sql`, `11_daily.sql`, then `12_admin.sql`.
- When a script changes, raise the `?v=` number on every script line in `index.html`, so phones fetch the new version.
- `.github/workflows/keep-awake.yml` stops the free database going to sleep.
- `admin.html` is the owner's control room, for discounts, reminders and leaderboards. It is locked with a password that is checked in the database. `supabase/12_admin.sql` says how to make a new set-up link.
- `tests` checks the game. `node tests/run.js` plays every challenge except the beach run with simulated players, to see how hard it is, and then uses the game in a browser to see that it plays properly. It needs Node and Playwright, takes about a minute, and cannot reach the real leaderboard. How hard each challenge should be is in `tests/hardness.js`. Run it before a change goes live. The top of `tests/run.js` lists the other ways to run it.
