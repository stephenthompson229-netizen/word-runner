/* What the tests share: a small web server for the game, a browser page with no way out to the internet, and a runner to play with.
   Nothing here can reach the real leaderboard. The page stops every request that is not for this server. A few slip past that as a page closes, so the browser itself also has no way out: it sends everything else to a door in this file that is always shut. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), KINDS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const serve = () => new Promise(ok => { const s = http.createServer((q, a) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; f = path.join(ROOT, path.normalize(f)); if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': KINDS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(a); }); s.listen(0, '127.0.0.1', () => ok(s)); });

/* start() gives { open, stop }. open() gives a page with the game on it.
   live: animate as in a real game. Without it the page asks for reduced motion, and every challenge finishes at once as a win. */
const start = async () => {
  const web = await serve(), url = `http://127.0.0.1:${web.address().port}/`; let shut = 0;
  const door = http.createServer((q, a) => { shut++; a.writeHead(403); a.end(); }).on('connect', (q, s) => { shut++; s.on('error', () => {}); s.end('HTTP/1.1 403 Forbidden\r\n\r\n'); }); await new Promise(ok => door.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ proxy: { server: `http://127.0.0.1:${door.address().port}`, bypass: '127.0.0.1' }, ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}) });
  const open = async ({ w = 390, h = 800, live = false } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: live ? 'no-preference' : 'reduce' });
    await ctx.route('**/*', r => r.request().url().startsWith(url) ? r.continue() : r.abort());
    /* a fixed day after every challenge has opened, so that the tests do not change with the calendar */
    await ctx.addInitScript(() => { const D = Date, off = D.parse('2027-12-01T12:00Z') - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; });
    const p = await ctx.newPage(); p.setDefaultTimeout(9000); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); await p.goto(url);
    /* a runner with this many blocks of each kind of training ([long, threshold, VO2 max], or one number), who has finished every challenge unless `more` says otherwise */
    p.runner = (blocks, more = {}) => p.evaluate(([b, more]) => { const S = WR.S(), r = WR.newRunner('Tester'), [long, lt, vo2] = Array.isArray(b) ? b : [b, b, b]; r.pts = 1e5; r.train = { long, lt, vo2, camp: 1, two: 1, ultra: 1, horse: 1, tube: 1, steam: 1, mile: 1, oly: 1, cross: 1 };
      Object.assign(r, { olyTop: 1, crossTop: 1, horseTop: 1, mileTop: 250, twoTop: 7190, beachTop: 10000, tier: SHOES.length - 1, streak: { n: 1, best: 1, last: WR.today() }, old: [0, 0], races: [{ id: 'race1', c: COURSES[0].id, t: 657, at: Date.now() - 1e6 }] }); const { train, ...rest } = more; Object.assign(r, rest); Object.assign(r.train, train); S.runners = { [r.id]: r }; S.active = r.id; WR.go('home'); }, [blocks, more]);
    /* what f gives for the runner as they are now */
    p.me = f => p.evaluate(`(${f})(WR.S().runners[WR.S().active])`);
    p.page = (v, tab) => p.evaluate(v => WR.go(v), v).then(() => tab && p.click(tab)); p.words = s => p.innerText(s).then(t => t.replace(/\s+/g, ' ').trim()); p.wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth); p.done = () => ctx.close(); return p; };
  return { open, turnedAway: () => shut, stop: async () => { await browser.close(); web.close(); door.close(); } }; };

/* runs the jobs a few at a time */
const pool = async (jobs, n) => { const out = []; let at = 0; await Promise.all(Array.from({ length: n }, async () => { while (at < jobs.length) { const i = at++; out[i] = await jobs[i](); } })); return out; };
module.exports = { start, pool };
