# Review and restructuring plan

Written in December 2026, about version 53. Nothing in the game was changed for this review.

## The short version

The game works, it is safe to play, and its online database matches the files here exactly. The trouble is the cost of adding to it. Three things cause most of that cost:

1. **Each challenge is written out by hand in about 30 places.** Miss one and something quietly breaks. Two bugs fixed in version 53 were exactly this: a trophy that could be lost when two devices joined up, and a blank pop-up for the challenge of the day.
2. **One file, `game.js`, holds nearly everything,** in very long lines.
3. **Ten of the thirteen running sessions have no test that really plays them.** That includes all three training sessions.

The advice is to improve it in small steps, each one released by itself, and not to rewrite it. Tests come first, because they make the later steps safe.

## What is good and should stay

- No framework, and nothing to install to play. This suits a game made mostly of drawings.
- The rules of each challenge (`makeSteam`, `makeTube` and so on) are already apart from the drawing and the buttons. That is why simulated players can test them.
- Prices, clocks and difficulty are in `settings.js`, and the owner has an admin page.
- Players' saves are checked strictly, and the database lets the public in only through named functions.
- The tests use saves from 18 old versions, a real database and simulated players.
- On the eight main pages, an automatic accessibility check found only two moderate problems, both about headings.

## What was found

### Structure

| Finding | Measured |
|---|---|
| `game.js` | 567 KB, 2,662 lines, 1,882 functions, in one block |
| Long lines | 41% of its lines are over 200 characters. The longest is 5,376 |
| The same file laid out normally | 15,272 lines |
| Lines that list most of the challenges by hand | about 30, in 5 files |
| Functions with more than 50 decision points | 46 (over 20 is usually thought hard to follow) |
| Names that are set and never used | 27 |

- Each challenge repeats the same steps in its own words: pay, count in, show the buttons, run, show the result, give the prize, hold the party. Little of it is copied word for word (about 3%), so an automatic tool will not tidy it. Someone has to pull out the shared steps with care.
- What a save may hold is described separately in the check for new saves, the joining of two copies, the online summary and the database. They can drift apart.
- In the database files, `wr_card` is written out in full 9 times and `wr_challenges` 6 times, because each new challenge copies both.
- The page's styles sit inside `index.html`, and all the files share one folder.

### Speed

| Finding | Measured |
|---|---|
| Downloaded before the game starts | 1.1 MB in 34 files, not counting the music recordings |
| Ready to play, slow 4G and a middling phone | 6.8 seconds the first time, 0.6 seconds after that |
| Recorded voices | 427 KB, 40% of the download, and not needed to start |
| Question sets | 285 KB, 27% of the download, for nine sets when a player uses one at a time |

- **Every release makes every player download all of it again,** because one version number covers every file.
- Once it has arrived the game starts quickly: about a quarter of a second of work on that slower phone. The download is the problem, not the code.

### Tests

There are 74 checks and 3 races in real time. On GitHub they take about two and a half minutes.

A counter was put in every function apart from the question and voice files, and then every test was run. The tests reach **2,261 of 3,263 functions (69%)**.

| Area | Reached | Notes |
|---|---|---|
| Rules and drawing of the horse, tube and steam challenges | 97 to 100% | also played in real time |
| Rules and drawing of the other challenges | 70 to 90% | |
| `game.js` | 63% | |
| Admin page | 57% | |
| Pictures along the training routes | 22% | |

What is missing, most important first:

1. **Playing these for real:** VO2 max, threshold, long run, Kenya camp, two-hour marathon, ultra, both 1500m races, cross country and beach. The tests open most of these with animation off, which ends them at once. For this review, random taps were sent to all thirteen sessions for up to 34 seconds each, and none gave an error. That is a spot check, not a test.
2. **Pages never opened by a test:** the runner profile, settings, one course's results and one challenge's results.
3. **Actions never tested:** sending a backup, adding a friend's code, choosing a photo, changing a name from the profile, and clearing a runner.
4. **Beach run difficulty,** which has no simulated player.
5. Losing, stopping half way and starting again, for every challenge.

The tests are written in the same dense style as the game, and `history.js` covers everything from saves to the shop. They also use a home-made runner, so a failure on GitHub leaves no picture or recording to look at.

## The plan

Each step is its own release. The rules for all of them:

- The save format, the names of saved things and the online functions do not change.
- Best times stay fair, so clocks and difficulty do not change.
- A step either moves code or changes what it does, never both.
- Every test passes before a release, and the owner says yes to each one.

### Step 1. Finish the safety net (medium): done

The tests now reach 86% of the functions, up from 69%. The beach run is guarded with one very steady simulated player, because the others fall over far sooner than real people do. The admin page (57%) and the recorded sounds are still the least tested parts.


- Play all thirteen sessions in real time, side by side. Each gets a win, a loss and a stop half way.
- Test the missing pages and actions above, and add a simulated beach runner.
- Add one test that goes through every challenge and checks that it appears everywhere it should: prizes, medals, joining copies, checking saves, promotion, database. This catches the version 53 kind of bug straight away.
- Report how much the tests reach on each push, and do not let it fall.

*Why first: every later step depends on it.*

### Step 2. Make it readable (small): done

Every script is the same program as before, and every style rule means the same. The layout makes the download about 2% bigger, which step 3 more than wins back, and step 6 removes.

- Lay out all the code with a standard tool, Prettier. This was tried on `game.js`: the program is identical before and after.
- Check for mistakes and unused names on every push, with ESLint. Remove the 27 unused names.
- Move the styles into their own file, and fix the two headings.

*Risk: very low.*

### Step 3. Make it quicker to open (small): done

On slow 4G and a middling phone, the game is ready in 4.2 seconds the first time, and it was 6.4. It waits for 705 KB, and it was 1,132 KB.

The second line below was a mistake in the plan. GitHub Pages marks every file as new at each release, whether it changed or not, so a version for each file would save nothing. Instead, the voices and songs are fetched in a way that uses the phone's own copy however old it is. That is 5 MB that a release no longer sends again. The scripts could be kept in the same way with a small helper called a service worker, but a mistake in one of those can leave a phone stuck on an old version. It is better to look at that with step 6, when the game is built and published by itself.


- Fetch the voices after the Run page has appeared, not before. If one has not arrived, the session goes on without it.
- Give each file its own version, so that a release sends only what changed.

*The first download drops by about 40%. The question sets wait until step 6, because saves and progress look up questions from every set.*

### Step 4. Describe each challenge once (medium): done

`challenges.js` has one entry for each challenge, with its facts, and `PLAY` in `game.js` has one with what it does. `master.js` has the harder level. The shop, the medals, the prizes, the leaderboards, the owner's page, the practice buttons, the coach's advice, the keys and the lists that join two saves all come from these. A test says what is missing from an entry that is not finished.

It was compared with the live version on 38 players and dates, and every page said exactly the same.


One entry for each challenge holds its name, price, unlock rule, prize, outfit, saved fields, master level, pictures and how to open it. The 30 hand-kept lines read from it, and are replaced a few at a time.

*This is the most valuable step. Afterwards a new challenge is one entry and its own files.*

### Step 5. Describe a save once (medium): done

`SAVE` in `src/core/saves.js` has every field, and the three ways that two copies can meet use the same joining. The old and new versions gave the same answer 617,000 times, on every old save in the tests and on pairs of changed copies of them. `tests/save.js` tests the rules without a browser.


One table lists every saved field: what is allowed, and how two copies join (keep the best, keep the lowest, add up). Checking and joining both read from it. The old and new versions run side by side on every old save in the tests, and must agree exactly, before the old one is removed.

*Risk: the highest here, because it touches players' progress. That is why it is alone and compared.*

### Step 6. Split up `game.js` (large): done

`game.js` is now made from 65 files in `src`, joined up by esbuild. The split was done by a program and checked by another: every one of the 823 things made in the old file is in the new one, word for word, except for the listeners, which now have names and are started in one place in `src/main.js`. Because that could be proved, it was one release and not many.

- `game.js` is kept in the repository, and a test checks that it is what `src` makes. It still has its `?v=` number, so phones that are open notice a new version as before, and no old files have to be kept.
- The tests workflow can publish the site after the tests pass. It starts doing so when the owner changes Settings, Pages, Source from "Deploy from a branch" to "GitHub Actions". Until then the site is published from `main` as before.
- The drawings and rules moved into `src` in a second release, with a folder for each challenge, and the same proof. What the owner's page needs too, `settings.js` and `challenges.js`, stays as it was.
- The questions are still fetched before the page opens, on purpose. Fetching a set only when it is wanted would save about a second on a slow phone. But starting a set again, making a backup, reading one and checking a save all look up every question. If a set did not arrive, a player could lose what they had learnt.

The plan was:

Move to standard JavaScript modules in folders:

```
src/
  core/        saves, joining, fitness, levels    (no page, so quick to test)
  online/      sending and fetching, photos
  sound/       music, voices, countdown
  pages/       home, questions, shop, race, board, progress, profile, settings
  sessions/    the shared steps, and the three training sessions
  challenges/  one folder each: rules, drawing, words, entry
  questions/   one file for each set, fetched when wanted
supabase/      the changes in order, and one file showing how things are now
tests/
```

- A small build step (esbuild) joins the modules up for players and names each file by its contents.
- GitHub publishes the site itself **after the tests pass**. A failing version could then never go live.
- Phones that are already open look for `game.js?v=` in the page to notice a new version. That has to keep working, and the last release's files have to stay for a while.
- `core` comes out first, then one page or challenge in each release.

### Step 7. Share the steps of a session (large): done

`src/challenges/steps.js` has the panel in the shop, the page before the start, paying, lining up and counting in, the result, the prize and the buttons after it. `src/pages/stage.js` has the award nights and the parties. All ten challenges use them, and what is left in each folder is its own rules, drawings and words. About 600 lines went.

- Every challenge was played in the old and new versions with the same clock and the same luck: won, lost, stopped, practised, at master level, and with reduced motion. The pictures, words, buttons, music and saves were compared all the way through, about 34,000 times, and were the same. That is why all ten went in one release.
- The beach run is different, because it can be run again and again and has no trophy. It shares the paying, the page before the start and the page after.
- What happens during a race is still in each challenge. The races are too different for one piece of code to do them all clearly.

The plan was:

One piece of code does the paying, counting in, buttons, stopping, result and prize. Each challenge keeps its own rules, drawing and words. Start with steam, tube and horse, which have the best tests.

### Step 8. Tidy the database files (small): done, except for the list of challenges

`supabase/functions.sql` has the current version of each of the 28 functions, with the file that it comes from and whether the game may call it. It is made by the same command as `game.js`. A test builds the database from the change files, makes every function again from this one, and checks that nothing changed.

The list of challenges is left for the next new challenge. That needs a change to the live database anyway, and until then it would be a risk with nothing to gain.

The plan was:

Keep the change files as history, and add one file with the current version of each function. A test checks that the two agree. Later, let `wr_card` and `wr_challenges` read a list of challenges, so that a new one needs one line.

### Step 9. Tidy the tests (medium): done

- Playwright runs every test. A failure leaves a picture of the page, and on GitHub a recording of every step too.
- `history.js` is now a folder: saves, release, joining, online, shop, questions and admin. The sessions are a folder as well.
- `tests/core` tests the sums and rules without a browser, in about three seconds: fitness, awards, streaks, outfits, saves and the small tools.
- Every test from before is still there under the same name, and does the same things. They were moved by a program, and then the game was broken on purpose in six ways to see that they notice. One of those was only noticed by a slow test, so a quick one checks it now too.
- A test also fails now if any page that it opened had an error, or if the online save refused something. Before, some only looked at the last page.

The plan was:

- Move to Playwright's own test runner, which gives a picture and recording of each failure and can run one test easily.
- Split `history.js` into saves, joining, online, shop, questions and admin.
- Test `core` directly, without a browser, so that most mistakes show up in seconds.

## What not to do

- **A rewrite, or a framework such as React.** It would risk players' progress, and the drawings would gain nothing.
- **A full move to TypeScript now.** Checking types through comments in `core` gives most of the benefit for much less change.
- **Breaking up the drawing code because it is long.** `drawRunner` is long but steady. Split it only when it needs to change.

## A sensible place to pause

Steps 1 to 4 fix most of what slows new features down, and they need no build step. New challenges could be added again after step 4. Steps 5 to 9 can go in between new features.

## How this was measured

- Sizes are after the usual gzip compression, as the site sends them.
- Loading was measured on the live site in Chromium, set to 1.6 Mbit/s, 150 ms delay and a processor slowed 4 times.
- Functions reached were counted by adding a counter to a copy of the game. This shows that code ran, not that its result was checked.
- The database was compared by a fingerprint of each function, live against these files. No player's data was read.
