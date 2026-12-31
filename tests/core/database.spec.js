/* IS THE LIST OF DATABASE FUNCTIONS RIGHT? supabase/functions.sql is made from the other files there. See build.js. */
const assert = require('assert/strict');
const { test } = require('@playwright/test');
const { makeDb } = require('../db.js');
const { functions } = require('../build.js');

test('supabase/functions.sql has every function in the database, as it is now', async () => {
  const db = await makeDb();
  try {
    const all = () =>
      db.look(
        "select n.nspname || '.' || p.proname as name, pg_get_functiondef(p.oid) as code, p.proacl::text as who from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'wr') order by 1",
      );
    const before = await all();
    const listed = [...functions().matchAll(/^create or replace function ([\w.]+)/gm)].map(x => x[1]);
    assert.deepEqual(
      listed,
      before.map(f => f.name),
    );
    /* nothing changes when they are all made again from the list */
    await db.run(functions());
    assert.deepEqual(await all(), before);
  } finally {
    await db.close();
  }
});
