# Word Runner

A running game: answer ten questions, train your runner, then race a 5k against friends.

- It is plain HTML and JavaScript. GitHub Pages serves it from the main branch.
- The game is written in small files in `src`, and `src/main.js` starts it. `node tests/run.js build` joins them up into `game.js`, which is what players get. Never change `game.js` by hand.
  - `src/core` has the sums and the saving: how fast a runner is, awards, what they wear. It needs nothing from the other folders, except to save online.
  - `src/online` sends and fetches, `src/sound` has the music and voices, and `src/pages` has a file for each page.
  - `src/sessions` has the training, and `src/questions` the rounds of questions.
  - `src/challenges` has a folder for each big challenge. `race.js` or `show.js` is its rules, drawings, music and party, and `page.js` is what the player does: its part of the shop, and the pages before, during and after. `list.js` has the list of them in the shop, and `steps.js` the steps that they all share: the page in the shop, paying, lining up, the result and the prize.
  - `src/drawing` has the runner and the places, and `src/shows` the celebrations. `src/pages/stage.js` has what every award night and party shares.
- The scripts next to `game.js` share their names with everything: `settings.js` has the numbers to change, `challenges.js` the facts about the challenges, and the rest are the questions.
- Progress saves by itself to Supabase. Nobody needs an account: each runner has a personal link.
- `config.js` says which Supabase project to use. Its key is the public one.
- The files in `supabase` create the database. Run them in order, once, in a new project: `setup.sql`, then `02_runner_page.sql`, `03_parkruns_and_questions.sql`, `04_photos.sql`, `05_topics.sql`, `06_challenges.sql`, `07_topic_scores.sql`, `08_copies.sql`, `09_spare_codes.sql`, `10_ultra.sql`, `11_daily.sql`, `12_admin.sql`, `13_horse.sql`, `14_tube.sql`, `15_steam.sql`, `16_swim.sql`, `17_old_copies.sql`, then `18_bus.sql`. Do not run `functions.sql`: it is made from the others, and shows every function as it is now, so that nobody has to work out which file has the last version.
- `src/core/saves.js` has everything that is kept about a player: what a new one starts with, what is allowed, and what happens when two copies of a player meet.
- `challenges.js` has one entry for each challenge, and every list of the challenges is made from it. `PLAY` in `src/challenges/play.js` has what each one does, and `src/challenges/master/rules.js` has the rules of its harder level.
- `src/core/level.js` works out which level of training a runner is at, and `src/sessions/levels.js` has what each level changes.
- `style.css` is how the game looks, and `admin.css` is how the owner's page looks.
- `voices` holds the recorded voices. They are fetched after the page has appeared, and phones keep them, and the songs, for good. So when one of them changes, raise its own `?v=` number in `src/sound`.
- When a script or a style file changes, raise the `?v=` number on every script and style line in `index.html` and `admin.html`, so phones fetch the new version.
- `node tests/run.js tidy` lays out the code in the usual way (Prettier) and lists mistakes and unused names (ESLint).
- `.github/workflows/keep-awake.yml` stops the free database going to sleep.
- `admin.html` is the owner's control room, for discounts, reminders and leaderboards. It is locked with a password that is checked in the database. `supabase/12_admin.sql` says how to make a new set-up link.
- `tests` checks the game. GitHub runs all of it each time anything is pushed (`.github/workflows/tests.yml`). To make a release, push to a branch, wait for "All tests passed", and then move the same commit to `main`. To run it on your own computer: `npm install` and `npx playwright install --with-deps chromium webkit` inside `tests`, once, and then `node tests/run.js` for the quick ones, or `node tests/run.js all` for everything. It cannot reach the real leaderboard.
  - Playwright runs them, and each file that ends in `.spec.js` has some. `test.js` is what they all start with, and `playwright.config.js` has the kinds. When one fails, it leaves a picture of the page. On GitHub there is also a recording of every step, to download from the page of the run.
  - `history` makes sure that every player is safe. It opens saves made by playing 18 old versions of the game, moves players between phones through a copy of the online save, and goes from the live version to the new one.
  - `core` tests the sums and the rules for a save by themselves, in a few seconds and without a browser. Most mistakes in `src/core` show up there first.
  - `play.spec.js` uses the game in a browser. `pages.spec.js` does everything there is to do on the quieter pages, and checks that every challenge is in each place that has a list of them.
  - `sound.spec.js` checks that the voices and songs arrive, and that the game goes on without them.
  - `sessions` plays the race, the training and every challenge from start to finish: winning, losing and stopping. The players are in `players.js`.
  - `hardness.spec.js` says how hard each challenge and each level of training should be. It also checks the rating that players see, which is `rating` in `challenges.js`.
  - `coverage.js` counts how many of the game's functions the tests use. GitHub shows it on each push, with a list of the biggest ones that nothing uses, and it is not allowed to fall under the number at the top of the file.
  - After a release that changes what is saved, run `node tests/make-saves.js`, so that players from that version are looked after too. Never make the old saves again.
  - The first lines of `run.js` list the other ways to run it.
