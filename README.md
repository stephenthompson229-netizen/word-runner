# Word Runner

A running game: answer ten questions, train your runner, then race a 5k against friends.

- It is plain HTML and JavaScript with no build step. GitHub Pages serves it from the main branch.
- Progress saves by itself to Supabase. Nobody needs an account: each runner has a personal link.
- `config.js` says which Supabase project to use. Its key is the public one.
- `supabase/setup.sql` creates the database. Run it once in a new project.
- `.github/workflows/keep-awake.yml` stops the free database going to sleep.
