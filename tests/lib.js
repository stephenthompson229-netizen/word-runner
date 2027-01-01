/* What the tests share: a small web server for the game, a browser page with no way out to the internet, and a runner to play with.
   Nothing here can reach the real leaderboard. The page stops every request that is not for this server. A few slip past that as a page closes, so the browser itself also has no way out: it sends everything else to a door in this file that is always shut. */
const coverage = require('./coverage.js');
const http = require('http'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  { execFileSync } = require('child_process'),
  { chromium, webkit, devices } = require('@playwright/test');
const ROOT = path.join(__dirname, '..'),
  KINDS = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.mp3': 'audio/mpeg',
  };
/* every phone in the tests has the same clock, on a day after every challenge has opened, so that the tests do not change with the calendar */
const AHEAD = Date.parse('2027-12-02T12:00Z') - Date.now();
const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] });
/* the version that players have now: the newest `main` that this computer knows about, or null */
const liveRef = () => {
  for (const r of ['origin/main', 'main'])
    try {
      return git('rev-parse', '--verify', r + '^{commit}')
        .toString()
        .trim();
    } catch {}
  return null;
};
/* a file of the game, as it is now, or as it was in an old version (ref) */
const kept = new Map(),
  fileOf = (f, ref) => {
    if (!ref) {
      const p = path.join(ROOT, path.normalize('/' + f));
      return p.startsWith(ROOT + path.sep) && fs.existsSync(p) && fs.statSync(p).isFile() ? fs.readFileSync(p) : null;
    }
    const k = ref + f;
    if (!kept.has(k))
      try {
        kept.set(k, git('show', `${ref}:${f}`));
      } catch {
        kept.set(k, null);
      }
    return kept.get(k);
  };

/* a web site with the game on it. ref: an old version to show, which can be changed while it is open, like a new release. db: an online save from db.js. down: the online save cannot be reached.
   github: how long a phone may keep a file, as on GitHub. broken: files that cannot be fetched, and with silent they never answer. asked: every file that was asked for.
   pieces: the page uses the files in src/ as they are, and not game.js, which is made from them.
   config.js is always replaced, so the address of the real online save is not even in the page. */
const makeSite = async ({ ref = null, db = null, github = false, broken = null, pieces = false } = {}) => {
  const site = { ref, db, down: false, calls: [], github, release: 1, broken, silent: false, asked: [], pieces };
  const web = http.createServer((q, a) => {
    const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html',
      send = (code, kind, body) => {
        /* GitHub lets a phone keep a file for a few minutes. After that the phone asks again, and each release makes every file look new. */
        const keep = site.github
          ? { 'cache-control': 'max-age=0', etag: `"${site.release}"` }
          : { 'cache-control': 'no-store' };
        a.writeHead(code, { 'content-type': kind, ...keep });
        a.end(body);
      };
    if (f.startsWith('rest/v1/rpc/')) {
      let b = '';
      q.on('data', x => (b += x)).on('end', async () => {
        const name = f.slice(12);
        if (!site.db || site.down) return send(503, 'application/json', '{}');
        const [code, back] = await site.db.call(name, JSON.parse(b || '{}'));
        site.calls.push([name, code, back]);
        send(code, 'application/json', JSON.stringify(back));
      });
      return;
    }
    site.asked.push(f);
    if (site.broken && site.broken.test(f)) return site.silent ? undefined : send(404, 'text/plain', '');
    if (f === 'config.js')
      return send(
        200,
        'text/javascript',
        `const CLOUD = { url: 'http://127.0.0.1:${web.address().port}', key: 'test' };`,
      );
    let body = fileOf(f, site.ref);
    if (body && !site.ref) body = coverage.count(f, body);
    if (body && f.endsWith('.html')) body = String(body).replace(/https:\/\/\w+\.supabase\.co/g, site.url.slice(0, -1));
    if (body && f === 'index.html' && site.pieces)
      body = body.replace(/<script src="game\.js[^>]*>/, '<script type="module" src="src/main.js">');
    /* admin.html says which online save it may talk to */ body
      ? send(200, KINDS[path.extname(f)] || 'application/octet-stream', body)
      : send(404, 'text/plain', '');
  });
  await new Promise(ok => web.listen(0, '127.0.0.1', ok));
  site.url = `http://127.0.0.1:${web.address().port}/`;
  site.close = () => {
    web.closeAllConnections();
    web.close();
  };
  return site;
};

/* Runs inside the page, for `fast`. Each picture is drawn 1/60 of a second after the last one on the page's own clock, however long it really took. So a race of 90 seconds is drawn in full, and in the same way on a slow computer and a quick one. */
const quickClock = () => {
  const real = { now: performance.now.bind(performance), frame: window.requestAnimationFrame.bind(window) };
  let now = 0;
  let id = 0;
  let waiting = new Map();
  let drawing = new Map();
  let turning = false;
  performance.now = () => now;
  /* the game works out every picture, but the paint only goes on one in ten, because painting is nearly all of the time */
  let count = 0;
  const pen = CanvasRenderingContext2D.prototype;
  for (const k of ['fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'drawImage']) {
    const paint = pen[k];
    pen[k] = function (...a) {
      if (count % 10 === 0) return paint.apply(this, a);
    };
  }
  const draw = () => {
    count++;
    now += 1000 / 60;
    drawing = waiting;
    waiting = new Map();
    /* a picture can be cancelled by the one before it */
    for (const [, f] of drawing) f(now);
    drawing.clear();
  };
  /* as many as fit in 40 milliseconds, and then the browser has a turn */
  const turn = () => {
    for (const end = real.now() + 40; waiting.size && real.now() < end;) draw();
    turning = waiting.size > 0;
    if (turning) real.frame(turn);
  };
  window.requestAnimationFrame = f => {
    if (!turning) real.frame(turn);
    turning = true;
    waiting.set(++id, f);
    return id;
  };
  window.cancelAnimationFrame = n => [waiting, drawing].forEach(l => l.delete(n));
};

/* Tracks are not loaded or played. Safari's engine on Linux can stop for ever, even on an empty page, when a track is changed for another one that was only just set. That does not happen at the speed of a real game, but it does when time goes by faster. So with that engine, only the tests that are `live` have tracks. */
const noTracks = () => {
  HTMLMediaElement.prototype.play = () => Promise.resolve();
  Object.defineProperty(HTMLMediaElement.prototype, 'src', { get: () => '', set() {} });
  window.Audio = function () {
    return document.createElement('audio');
  };
};

/* start() gives { open, site, stop }. site() gives a site of its own, and open() gives a new phone with the game open on it.
   live: animate as in a real game. Without it the page asks for reduced motion, and every challenge finishes at once as a win.
   fast: the same as live, but time goes by as fast as this computer can draw it.
   at: the date and time it is on that phone, if it matters. save: what is already saved on the phone. hash: the end of the address, such as a personal link. */
const start = async ({ safari = false } = {}) => {
  const main = await makeSite(),
    sites = [main];
  let shut = 0;
  const door = http
    .createServer((q, a) => {
      shut++;
      a.writeHead(403);
      a.end();
    })
    .on('connect', (q, s) => {
      shut++;
      s.on('error', () => {});
      s.end('HTTP/1.1 403 Forbidden\r\n\r\n');
    });
  await new Promise(ok => door.listen(0, '127.0.0.1', ok));
  const how = {
    proxy: { server: `http://127.0.0.1:${door.address().port}`, bypass: '127.0.0.1' },
    ...(process.env.CHROMIUM && !safari ? { executablePath: process.env.CHROMIUM } : {}),
  };
  const browser = await (safari ? webkit : chromium).launch(how);
  const open = async ({
    w = 390,
    h = 800,
    live = false,
    site = main,
    save = '',
    hash = '',
    page = '',
    at = '',
    fast = false,
    apple = safari,
    keeps = false,
  } = {}) => {
    const phone = {
      viewport: { width: w, height: h },
      reducedMotion: live || fast ? 'no-preference' : 'reduce',
      timezoneId: 'Europe/London',
      ...(safari ? (apple ? { hasTouch: true } : { userAgent: devices['Desktop Safari'].userAgent }) : {}),
      ...(apple
        ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' }
        : {}),
    };
    /* Safari only keeps files for later when it has a folder for them */
    const folder = safari && keeps ? fs.mkdtempSync(path.join(os.tmpdir(), 'phone-')) : '';
    const ctx = await (folder
      ? webkit.launchPersistentContext(folder, { ...how, ...phone })
      : browser.newContext(phone));
    /* keeps: the phone keeps the files that it has fetched. The browser cannot do that while requests are being looked at, so this leaves it to the closed door to turn the others away. */
    if (!keeps)
      await ctx.route('**/*', r => {
        /* a photo from this phone has an address that starts with blob: in Safari, and never leaves the page */
        const url = r
          .request()
          .url()
          .replace(/^blob:/, '');
        return url.startsWith(site.url) ? r.continue() : r.abort();
      });
    await ctx.addInitScript(
      off => {
        const D = Date;
        window.ahead = 0;
        /* a test can move this on, in milliseconds */ window.Date = class extends D {
          constructor(...a) {
            a.length ? super(...a) : super(D.now() + off + ahead);
          }
          static now() {
            return D.now() + off + ahead;
          }
        };
      },
      at ? Date.parse(at) - Date.now() : AHEAD,
    );
    /* the sounds that the page makes, by their address, so that a test can look at them */
    await ctx.addInitScript(() => {
      const address = URL.createObjectURL;
      window.tracks = {};
      window.Blob = class extends Blob {
        constructor(parts, ...a) {
          super(parts, ...a);
          this.parts = parts;
        }
      };
      URL.createObjectURL = b => {
        const url = address.call(URL, b);
        window.tracks[url] = b.parts;
        return url;
      };
    });
    if (fast) await ctx.addInitScript(quickClock);
    if (safari && !live) await ctx.addInitScript(noTracks);
    if (save)
      await ctx.addInitScript(s => {
        try {
          if (!sessionStorage.getItem('put')) {
            sessionStorage.setItem('put', 1);
            localStorage.setItem('word-runner-save', s);
          }
        } catch {}
      }, save);
    const p = await ctx.newPage();
    p.setDefaultTimeout(safari ? 20000 : 9000); // Safari's engine is slower here, because it draws without a graphics chip
    p.setDefaultNavigationTimeout(30000); // the first page takes a while when four browsers start at once
    p.errors = [];
    coverage.listen(p);
    /* Safari calls it an error in the page when a request is turned away, or stopped because the page was closed */
    p.on('pageerror', e => {
      if (!safari || !/due to access control checks\.$/.test(e.message)) p.errors.push(e.message);
    });
    await p.goto(site.url + page + hash);
    /* a runner with this many blocks of each kind of training ([long, threshold, VO2 max], or one number), who has finished every challenge unless `more` says otherwise */
    p.runner = (blocks, more = {}) =>
      p.evaluate(
        ([b, more]) => {
          const S = WR.S(),
            r = WR.newRunner('Tester'),
            [long, lt, vo2] = Array.isArray(b) ? b : [b, b, b];
          r.pts = 1e5;
          r.train = {
            long,
            lt,
            vo2,
            camp: 1,
            two: 1,
            ultra: 1,
            horse: 1,
            tube: 1,
            steam: 1,
            bus: 1,
            swim: 1,
            mile: 1,
            oly: 1,
            cross: 1,
          };
          Object.assign(r, {
            olyTop: 1,
            crossTop: 1,
            horseTop: 1,
            mileTop: 250,
            twoTop: 7190,
            beachTop: 10000,
            tier: SHOES.length - 1,
            streak: { n: 1, best: 1, last: WR.today() },
            old: [0, 0],
            races: [{ id: 'race1', c: COURSES[0].id, t: 657, at: Date.now() - 1e6 }],
          });
          const { train, ...rest } = more;
          Object.assign(r, rest);
          Object.assign(r.train, train);
          S.runners = { [r.id]: r };
          S.active = r.id;
          WR.go('home');
        },
        [blocks, more],
      );
    /* what f gives for the runner as they are now */
    p.me = f => p.evaluate(`(${f})(WR.S().runners[WR.S().active])`);
    p.page = (v, tab) => p.evaluate(v => WR.go(v), v).then(() => tab && p.click(tab));
    p.words = s => p.innerText(s).then(t => t.replace(/\s+/g, ' ').trim());
    p.wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    let closed = null;
    p.done = () => (closed ||= ctx.close().then(() => folder && fs.rmSync(folder, { recursive: true, force: true })));
    /* waits until everything on this phone is saved online */
    p.synced = () =>
      p.waitForFunction(() => {
        const S = WR.S(),
          l = Object.values(S.runners);
        return l.length && l.every(r => (S.sent || {})[r.id] === r.rev);
      });
    return p;
  };
  return {
    open,
    turnedAway: () => shut,
    site: async o => {
      const s = await makeSite(o);
      sites.push(s);
      return s;
    },
    stop: async () => {
      await browser.close();
      sites.forEach(s => s.close());
      door.close();
    },
  };
};

module.exports = { start, noTracks, fileOf, liveRef, git, ROOT, AHEAD };
