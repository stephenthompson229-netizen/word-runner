# Word Runner

Real players have weeks of progress in this game. Anything pushed to `main` goes live for them within a minute.

- Never push new work straight to `main`. Push it to a branch, wait until the GitHub check "All tests passed" is green for that commit, ask the owner, and then fast-forward `main` to the same commit.
- If a test fails, find out why. Do not loosen a test, remake `tests/saves.json` or run `freeze` just to make it pass.
- When a script changes, raise the `?v=` number on every script line in `index.html` and `admin.html`.
- New things that are saved, won or bought need a test in `tests/history.js`.
- The repository is public: no personal details in code, tests or commit messages.
