/* A database of our own for the tests. It is real Postgres, running inside Node, and it is built from the same files in `supabase` as the real one.
   So the tests find out what the online save would truly say, without going anywhere near it. It starts empty, and is thrown away at the end. */
const fs = require('fs'),
  path = require('path'),
  { PGlite } = require('@electric-sql/pglite'),
  { pgcrypto } = require('@electric-sql/pglite/contrib/pgcrypto');
const DIR = path.join(__dirname, '..', 'supabase'),
  FILES = [
    'setup.sql',
    ...fs
      .readdirSync(DIR)
      .filter(f => /^\d+_.*\.sql$/.test(f))
      .sort(),
  ];
const makeDb = async () => {
  const pg = new PGlite({ extensions: { pgcrypto } });
  await pg.exec('create role anon nologin;');
  for (const f of FILES)
    try {
      await pg.exec(fs.readFileSync(path.join(DIR, f), 'utf8'));
    } catch (e) {
      throw new Error(`supabase/${f}: ${e.message}`, { cause: e });
    }
  const types = {},
    list = await pg.query(
      "select p.proname as name, p.proargnames as args, (select array_agg(format_type(x, null) order by i) from unnest(p.proargtypes) with ordinality u(x, i)) as types from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'wr\\_%'",
    );
  for (const r of list.rows) types[r.name] = Object.fromEntries((r.args || []).map((a, i) => [a, r.types[i]]));
  /* calls one function as a player would: with no rights except the ones the files give. It answers [status, what came back]. */
  const call = async (name, args = {}) => {
    const T = types[name],
      keys = Object.keys(args);
    if (!T || keys.some(k => !T[k])) return [404, { message: `no function ${name}(${keys})` }];
    const sql = `select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}::${T[k]}`).join()}) as x`,
      values = keys.map(k => (T[k] === 'jsonb' ? JSON.stringify(args[k]) : args[k]));
    try {
      return [
        200,
        await pg.transaction(async q => {
          await q.exec('set local role anon');
          return (await q.query(sql, values)).rows[0].x;
        }),
      ];
    } catch (e) {
      return [400, { message: e.message }];
    }
  };
  /* the owner's view, for looking at what was stored */
  const look = async (sql, args) => (await pg.query(sql, args)).rows;
  return { call, look, types, close: () => pg.close() };
};
module.exports = { makeDb };
