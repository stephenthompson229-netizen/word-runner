/* TUNES THAT ARE RECORDINGS
   Our own recorded songs. len: seconds before it starts again. again: how much of the end is repeated then. If one cannot be loaded, the tune of the same name in PARKSONGS plays instead.
   ultra: made for the game, at 124 beats a minute, with the family's own words. */
import { S } from '../core/save.js';
import { ac, hiss, setAc, setHiss } from './sound.js';
import {
  bandOut,
  buildBar,
  danceBar,
  driveBar,
  floatBar,
  hushBand,
  jam,
  keepPlaying,
  popBar,
  setJam,
  songBar,
  songLen,
} from './bands.js';
import { tape, wavOf } from './tape.js';
import { addVoice, viaTape, voices, voicesSoon } from './voices.js';
import { COUNT_SECS } from './countdown.js';
import { PARKSONGS } from './tunes.js';
import { addCrowd, crossTimes, crowdWarm } from '../challenges/cross/race.js';

export const SONG_FILES = {
  ultra: {
    file: 'ultra.mp3?v=2',
    len: (54 * 240) / 124,
    again: (38 * 240) / 124,
    words: [
      [15.7, 'Isaac is a great runner!'],
      [19.6, 'Lewis runs fast!'],
      [23.5, 'Three generations, at the parkrun!'],
      [27.3, 'With Grandad Tony, and Dad Stephen!'],
      [33.1, 'The family is on top!'],
      [37, 'Bring in the medals!'],
      [40.9, 'Having all the fun!'],
      [46.7, 'Isaac is a great runner!'],
      [50.6, 'Lewis runs fast!'],
      [54.4, 'Three generations, at the parkrun!'],
      [58.3, 'With Grandad Tony, and Dad Stephen!'],
      [64.1, 'The family is on top!'],
      [68, 'Bring in the medals!'],
      [71.8, 'Having all the fun!'],
      [87.3, 'The family is on top!'],
      [91.2, 'Bring in the medals!'],
      [95.1, 'Having all the fun!'],
    ],
  },
  /* “Feed the Beasts” by Hakim Mendjeli, made with Suno for Man v Horse, at 96.9 beats a minute with one line of words to a bar. The race plays it from the start, and the feast goes on from the third verse. Half of the parkruns have it too: see raceTune in src/core/fitness.js. */
  horse: {
    file: 'horse.mp3?v=1',
    len: 183.4,
    again: 144.1,
    words: [
      [2.5, '“Feed the Beasts” by Hakim Mendjeli'],
      [5.6, '“Feed the Beasts” by Hakim Mendjeli'],
      [19.4, 'Lewis knows who the hero is'],
      [21.9, 'No need to ask, the answer’s his'],
      [24.3, 'The youngest, the fastest, the handsomest too'],
      [26.8, 'Just ask Lewis, he’ll confirm it’s true'],
      [29.3, 'Sports scholar with an eleven-plus brain'],
      [31.8, 'Collecting victories again and again'],
      [34.2, 'Running the show with effortless flair'],
      [36.7, 'Modesty? He’ll get to that next year'],
      [39.2, 'Isaac, Lewis and Raif'],
      [41.7, 'Three different kinds of great'],
      [44.2, 'One’s got the looks, one’s got the pace'],
      [46.6, 'One’s cooking dinner for the human race'],
      [49.1, 'Feed them early, feed them late'],
      [51.6, 'Never leave an empty plate'],
      [54.1, 'When the hunger strikes, evacuate!'],
      [56.5, 'Isaac, Lewis and Raif!'],
      [59.0, 'Raif is a running track on legs'],
      [61.5, 'Powered by pasta, chicken and eggs'],
      [64.0, 'Half a boy and half a monster'],
      [66.4, 'The teenage years have found a sponsor'],
      [68.9, 'Everybody knows he’s faster than Stephen'],
      [71.4, 'Don’t ask Stephen, he won’t believe it'],
      [73.9, 'He mogs them all, spectacular'],
      [78.8, 'He acts all tough, he’s got that stare'],
      [81.3, 'Pretends that he doesn’t really care'],
      [83.8, 'But underneath that teenage attitude'],
      [86.3, 'He’s kind and sweet, just give him food!'],
      [88.7, 'Isaac, Lewis and Raif'],
      [91.2, 'Three different kinds of great'],
      [93.7, 'One’s got the looks, one’s got the pace'],
      [96.2, 'One’s cooking dinner for the human race'],
      [98.6, 'Feed them early, feed them late'],
      [101.1, 'Never leave an empty plate'],
      [103.6, 'When the hunger strikes, evacuate!'],
      [106.1, 'Isaac, Lewis and Raif!'],
      [108.5, 'Here comes Isaac, king of the sag'],
      [111.0, 'Half his trousers, twice the swag'],
      [113.5, 'Know a better hockey player?'],
      [116.0, 'Go ahead, name one, I dare ya!'],
      [118.5, 'Smart and chilled, taking life easy'],
      [120.9, 'Making everything look so breezy'],
      [128.4, 'Isaac knew what had to be done'],
      [130.8, 'Learned how to cook while the others run'],
      [133.3, 'While Raif and Lewis demand to be fed'],
      [135.8, 'Chef Isaac’s making gourmet bread'],
      [138.3, 'Who’s the hero? Lewis!'],
      [140.7, 'Who’s faster than Stephen? Raif!'],
      [143.2, 'Who’s making dinner? Isaac!'],
      [145.7, 'Who’s washing up?'],
      [148.2, 'Anybody?'],
      [149.5, 'Isaac, Lewis and Raif'],
      [151.9, 'Three different kinds of great'],
      [154.4, 'One’s got the looks, one’s got the pace'],
      [156.9, 'One’s cooking dinner for the human race'],
      [159.4, 'Feed them early, feed them late'],
      [161.8, 'Never leave an empty plate'],
      [164.3, 'When the hunger strikes, evacuate!'],
      [166.8, 'Isaac, Lewis and Raif!'],
      [169.3, 'Lewis is the hero'],
      [171.8, 'Raif is the beast'],
      [174.2, 'Isaac is the chef'],
      [176.7, 'Dinner’s ready, boys!'],
    ],
  },
  horseparty: {
    file: 'horse-feast.mp3?v=1',
    len: 76,
    again: 76,
    words: [
      [0.2, 'Here comes Isaac, king of the sag'],
      [2.7, 'Half his trousers, twice the swag'],
      [5.2, 'Know a better hockey player?'],
      [7.7, 'Go ahead, name one, I dare ya!'],
      [10.2, 'Smart and chilled, taking life easy'],
      [12.6, 'Making everything look so breezy'],
      [20.1, 'Isaac knew what had to be done'],
      [22.5, 'Learned how to cook while the others run'],
      [25.0, 'While Raif and Lewis demand to be fed'],
      [27.5, 'Chef Isaac’s making gourmet bread'],
      [30.0, 'Who’s the hero? Lewis!'],
      [32.4, 'Who’s faster than Stephen? Raif!'],
      [34.9, 'Who’s making dinner? Isaac!'],
      [37.4, 'Who’s washing up?'],
      [39.9, 'Anybody?'],
      [41.2, 'Isaac, Lewis and Raif'],
      [43.6, 'Three different kinds of great'],
      [46.1, 'One’s got the looks, one’s got the pace'],
      [48.6, 'One’s cooking dinner for the human race'],
      [51.1, 'Feed them early, feed them late'],
      [53.5, 'Never leave an empty plate'],
      [56.0, 'When the hunger strikes, evacuate!'],
      [58.5, 'Isaac, Lewis and Raif!'],
      [61.0, 'Lewis is the hero'],
      [63.5, 'Raif is the beast'],
      [65.9, 'Isaac is the chef'],
      [68.4, 'Dinner’s ready, boys!'],
    ],
  },
  /* “iPad Eyes” by Hakim Mendjeli, made with Suno for the New Year's Swim, at 101 beats a minute. The race has the middle of it, from “New year, same boys” to the end of the second chorus. That is 29 bars (SWIM.bar in settings.js), which is just as long as it takes the pub to shut. The party has the beginning and the end. Lines with somebody's name in them are sung, but not written here. */
  swim: {
    file: 'swim.mp3?v=1',
    len: 71.2,
    again: 71.2,
    words: [
      [0, '“iPad Eyes” by Hakim Mendjeli'],
      [2.1, 'New year, same boys'],
      [4.2, 'Same old digital toys'],
      [6.6, 'You can take them anywhere'],
      [8.9, 'They won’t even know they’re there'],
      [13.8, 'Living life the way they choose'],
      [16.0, 'Summer sun and summer skies'],
      [18.3, 'Reflected in their iPad eyes'],
      [20.8, 'Take them to Paris, Tokyo or Rome'],
      [23.0, 'With a phone in their hand, anywhere feels like home'],
      [25.5, 'Across the mountains, across the sea'],
      [27.7, 'But what’s the password for the Wi-Fi, please?'],
      [32.7, 'Getting even faster, summer after summer'],
      [35.2, 'Nobody knows how fast he goes'],
      [37.2, 'But nothing runs faster than his runny nose'],
      [39.8, 'A sporting legend, a gaming pro'],
      [42.2, 'The youngest hero of the show'],
      [44.6, 'He’s got the speed, he’s got the flair'],
      [47.1, 'Has anybody got a tissue to spare?'],
      [51.8, 'Living life the way they choose'],
      [54.0, 'Summer sun and summer skies'],
      [56.3, 'Reflected in their iPad eyes'],
      [58.8, 'Take them to Paris, Tokyo or Rome'],
      [61.0, 'With a phone in their hand, anywhere feels like home'],
      [63.5, 'Across the mountains, across the sea'],
      [65.7, 'But what’s the password for the Wi-Fi, please?'],
    ],
  },
  swimparty: {
    file: 'swim-party.mp3?v=1',
    len: 122.6,
    again: 122.6,
    words: [
      [1.0, '2027!'],
      [3.3, 'New year, new ambitions?'],
      [7.3, 'Guys? Can you put your phones down?'],
      [10.4, '“iPad Eyes” by Hakim Mendjeli'],
      [20.8, 'Give him a controller, he needs nothing'],
      [23.2, 'He can pick his nose and eat the last fries'],
      [25.4, 'An expert in multitasking, what a surprise!'],
      [28.3, 'Any resolutions for 2027?'],
      [30.7, 'Gaming all day is his idea of heaven'],
      [33.1, 'A little bit of hockey, a whole lot of sagging'],
      [35.4, 'His trousers are losing the battle with gravity'],
      [39.9, 'Making moves nobody saw before'],
      [42.4, 'Trading stocks, watching them rise'],
      [44.6, 'A teenage mogul with financial eyes'],
      [46.9, 'Checkmate here, a profit there'],
      [49.3, 'Checking the markets, fixing his hair'],
      [51.7, 'He’s got the looks, he’s got the swag'],
      [54.1, 'Almost as much style as his dad'],
      [56.4, 'Almost.'],
      [58.2, 'Let’s not get carried away.'],
      [59.7, 'What are we doing in 2027?'],
      [61.7, 'Gaming!'],
      [62.5, 'What are we doing on our summer vacation?'],
      [64.7, 'Gaming!'],
      [65.7, 'What about the local culture?'],
      [67.4, 'Is there Wi-Fi?'],
      [68.5, 'What about the beautiful scenery?'],
      [70.2, 'Wait, I’m charging my iPad.'],
      [75.6, 'Living life the way they choose'],
      [77.8, 'Summer sun and summer skies'],
      [80.1, 'Reflected in their iPad eyes'],
      [82.6, 'Take them to Paris, Tokyo or Rome'],
      [84.8, 'With a phone in their hand, anywhere feels like home'],
      [87.3, 'Across the mountains, across the sea'],
      [89.5, 'But what’s the password for the Wi-Fi, please?'],
      [92.7, '2027!'],
      [94.3, 'Three boys in digital heaven'],
      [96.7, 'A whole wide world for them to roam'],
      [99.1, 'As long as they’ve got their chargers from home'],
      [102.3, 'Happy New Year, boys!'],
      [104.9, 'Pull your trousers up.'],
      [108.0, 'Blow your nose.'],
      [110.0, 'Stop checking the markets.'],
      [112.9, 'And who ate the last fries?'],
    ],
  },
};
/* A big file that hardly ever changes, such as a song. GitHub marks every file as new at each release, so a phone would fetch them all again. This uses the phone's own copy, however old it is, if there is one.
   So when one of these files changes, the number after ?v= has to change too. If the copy is no good, a new one is fetched. */
export const keptFile = async url => {
  for (const cache of ['force-cache', 'reload']) {
    const a = await fetch(url, { cache });
    if (a.ok) return a;
  }
  throw new Error(`no ${url}`);
};
const songBytes = f =>
  (f.bytes =
    f.bytes ||
    keptFile(f.file)
      .then(a => a.arrayBuffer())
      .catch(() => {
        f.bytes = null;
        return null;
      }));
const songDecode = async (f, rate) => {
  const b = await songBytes(f);
  if (!b) return null;
  const off = new (window.OfflineAudioContext || webkitOfflineAudioContext)(1, 1, rate);
  return new Promise((ok, no) => {
    const q = off.decodeAudioData(b.slice(0), ok, no);
    if (q && q.catch) q.catch(no);
  }).catch(() => null);
};
/* for everything that plays its music live: ready before the start, or not used */
export const songReady = async id => {
  const f = SONG_FILES[id];
  if (f && !f.buf && !viaTape() && !S.mute) f.buf = await songDecode(f, 44100);
};
/* the words being sung now, or nothing */
export const songWords = (id, pos) => {
  const f = SONG_FILES[id];
  if (!f || S.mute || pos < 0 || !(viaTape() ? (tape.made['race-' + id] || {}).file : jam && jam.part === 'file'))
    return '';
  const at = pos < f.len ? pos : f.len - f.again + ((pos - f.len) % f.again),
    w = f.words.filter(x => x[0] - 0.1 <= at).pop();
  return w && at < w[0] + 3.1 ? w[1] : '';
};
/* the music of a party with a recording. The party waits a moment for it.
   ready and music go to startParty. words: the ones being sung now. time: seconds since the song began. */
export const partySong = id => {
  const f = SONG_FILES[id];
  let from = null,
    now = 0;
  return {
    ready: () => songReady(id),
    music: t => {
      if (from === null && (S.mute || f.buf || viaTape() || t > 3.5)) from = t;
      now = t - (from || 0);
      if (from === null) return;
      if (now < f.len + 60) playSong(id, now);
      else hushBand(0.6);
    },
    words: () => songWords(id, from === null ? -1 : now),
    time: () => now,
  };
};
/* call this on every frame, like keepPlaying */
export const playSong = (id, pos) => {
  const f = SONG_FILES[id],
    q = PARKSONGS[id];
  if (S.mute || viaTape() || !f || !f.buf || (jam && jam.part === 'song'))
    return keepPlaying('song', pos, songLen(q), 9000, 0.5, songBar(id));
  try {
    if (!ac || ac.state !== 'running') return;
    const now = ac.currentTime;
    if (jam && jam.part === 'file' && Math.abs(now - jam.from - pos) < 0.3) return;
    hushBand(0.03);
    const out = ac.createGain(),
      src = ac.createBufferSource();
    out.gain.value = 0.55;
    src.buffer = f.buf;
    src.loop = true;
    src.loopStart = f.len - f.again;
    src.loopEnd = f.len;
    src.connect(out).connect(ac.destination);
    src.start(now, pos < f.len ? pos : f.len - f.again + ((pos - f.len) % f.again));
    setJam({ part: 'file', out, src, from: now - pos, bar: 0 });
  } catch {}
};
export const makeTape = kind =>
  (tape.jobs[kind] =
    tape.jobs[kind] ||
    (async () => {
      {
        const f = SONG_FILES[kind.slice(5)],
          hi = 32000,
          b = f && (await songDecode(f, hi));
        if (b) {
          const all = new Float32Array(Math.ceil(4.5 * hi) + b.length),
            n = b.numberOfChannels;
          for (let c = 0; c < n; c++) {
            const x = b.getChannelData(c),
              at = Math.round(4.5 * hi);
            for (let i = 0; i < x.length; i++) all[at + i] += x[i] / n;
          }
          const begins = 4.5 - COUNT_SECS;
          await voicesSoon();
          return (tape.made[kind] = {
            file: true,
            at: { song: { t: 4.5, len: f.len, again: f.again } },
            begins,
            url: wavOf(addVoice(all, hi, begins), hi),
          });
        }
      }
      const list = [],
        song = kind.startsWith('race-') && kind.slice(5);
      if (song)
        list.push([
          'song',
          song === 'cross' ? Math.ceil((crossTimes().end + 7) / songLen(PARKSONGS.cross)) : PARKSONGS[song].bars || 16,
          songLen(PARKSONGS[song]),
          8,
          9000,
          0.5,
          songBar(song),
        ]);
      else if (kind === 'long') list.push(['pop', 32, LONG.beat, 28, 4200, 0.6, popBar]);
      else if (kind === 'lt') list.push(['drive', 1 + THRESH.reps * 10 - 2, THRESH.bar, 0, 8000, 0.5, driveBar]);
      else
        for (let i = 0; i < TRACK.reps; i++) {
          const step = 60 / TRACK.need[i],
            wait = i ? 1.6 : COUNT_SECS;
          if (i) list.push(['float' + i, 4, step * 8, 4, 3000, 0.55, floatBar(step, i)]);
          list.push(
            ['build' + i, 1, wait, 0, 5000, 0.5, buildBar(wait)],
            ['dance' + i, 12, step * 8, 8, 9000, 0.5, danceBar(step, i)],
          );
        }
      const at = {},
        rate = 22050;
      let t = 4.5,
        mix = null;
      list.forEach(([name, bars, len, again]) => {
        at[name] = { t, len: bars * len, again: again * len };
        t += bars * len + (name.startsWith('build') ? 0 : 1.2);
      });
      const all = new Float32Array(Math.ceil(t * rate));
      /* four bars at a time, because recording a whole tune in one go is very slow. The dance repeats its bars, so those are copied. */
      for (const [name, bars, len, , soft, vol, play] of list)
        for (let n = 0; n < bars; n += 4) {
          const some = Math.min(4, bars - n);
          if (!(name.startsWith('dance') && n > 4)) {
            const live = ac,
              was = hiss;
            let job;
            const off = new (window.OfflineAudioContext || webkitOfflineAudioContext)(
              1,
              Math.ceil((some * len + 1.2) * rate),
              rate,
            );
            try {
              setAc(off);
              setHiss(tape.hiss);
              const out = bandOut(soft, vol);
              for (let i = 0; i < some; i++) play(out, n + i, i * len);
              tape.hiss = hiss;
              job = new Promise((ok, no) => {
                off.oncomplete = e => ok(e.renderedBuffer);
                const q = off.startRendering();
                if (q && q.catch) q.catch(no);
              });
            } finally {
              setAc(live);
              setHiss(was);
            }
            mix = (await job).getChannelData(0);
          }
          const from = Math.round((at[name].t + n * len) * rate);
          for (let i = 0; i < mix.length && from + i < all.length; i++) all[from + i] += mix[i];
        }
      if (song === 'cross') {
        await crowdWarm(rate);
        addCrowd(all, rate, at.song.t);
      }
      /* begins: where the countdown starts in the track. The threshold and VO2 max tunes begin underneath it. */
      const begins = 4.5 - (kind === 'vo2' ? 0 : kind === 'lt' ? COUNT_SECS - THRESH.set : COUNT_SECS);
      await voicesSoon();
      return (tape.made[kind] = { at, begins, url: wavOf(addVoice(all, rate, begins), rate) });
    })()
      .then(() => {
        if (!voices.countdown) delete tape.jobs[kind]; /* made without the voice, so it is made again next time */
      })
      .catch(() => {
        delete tape.jobs[kind];
      }));
