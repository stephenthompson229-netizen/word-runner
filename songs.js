/* THE PARKRUN SONGS: an original happy tune for each parkrun, 8 bars long and then round again. The code that plays them is in game.js.
   Each bar has 16 letters. In a tune, 1 to 7 are the notes of the scale, a to g are the same notes higher up, x y z are 5 6 7 lower down, - holds the note and . is a rest.
   steps: running steps a minute, which is always inside the perfect rhythm for a race, so tapping in time with the music helps. Two letters go by for every step.
   key: the bottom note of the scale. chords: one for each bar. low: the bass, where 1 is the bottom of the chord, 3 and 5 are higher in it, 6 is one above that and 8 is the top. comp: when the chords are played. x means a hit. swing: how late every second letter is. */
const MAJOR = [0, 2, 4, 5, 7, 9, 11], FOLK = [0, 2, 4, 5, 7, 9, 10];
const PARKSONGS = {
  /* flat and fast: disco */
  peninsula: { key: 62, steps: 192, lead: 'synth', chordal: 'synth', scale: MAJOR, chords: '16451645', kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', low: '1.8.1.8.1.8.1.8.', comp: '..x..x....x..x..',
    tune: ['5.5.a-.a..5.6.5.', '6.6.c-.c..b.a.6.', '6.6.a-.a..6.a.b.', 'b-..b.c.b.a.7.5.', 'c.c.c-.b..a.5.a.', 'c.c.e-.c..b.a.6.', 'd.c.a-.6..a.b.c.', 'b---..5.6.7.b...'] },
  /* beside the sea: steel drums */
  whitstable: { key: 65, steps: 178, lead: 'steel', chordal: 'pluck', scale: MAJOR, chords: '11451451', kick: 'x.....x.x.....x.', snare: '......x.....x...', hat: 'x.xxx.xxx.xxx.xx', low: '1.....5.8.....5.', comp: '...x..x....x..x.',
    tune: ['3..4..5...3.5...', '5..6..5...3.1...', '6..6..a...6.4...', '5..5..7...b.7...', 'c..b..a...5.3...', '4..6..a...6.a...', 'b..a..7...6.5...', 'a-....5.a-......'] },
  /* the home track: a marching band */
  sutcliffe: { key: 58, steps: 184, lead: 'brass', chordal: 'brass', scale: MAJOR, chords: '14151451', kick: 'x.......x.......', snare: '..x.x.x...x.xxx.', hat: 'x.......x.......', low: '1...5...1...5...', comp: '..x...x...x...x.',
    tune: ['5--56-5-3---5---', '6--6a-6-4---6---', '5--5a-5-3-4-5---', '2--23-4-5-------', 'a--ab-a-5---3---', '6--6a-c-d---a---', 'b--bc-b-7-6-5-7-', 'a---5-5-a-------'] },
  /* the old cathedral city: a village dance on flutes */
  canterbury: { key: 62, steps: 186, lead: 'flute', chordal: 'pluck', scale: FOLK, chords: '17151741', kick: 'x.....x.x.....x.', snare: '................', hat: '..x...x...x...xx', low: '1.......5.......', comp: 'x.....x.x...x...',
    tune: ['1-3-5-5-6-5-4-3-', '2-4-7-7-6-5-4-2-', '1-3-5-a-7-6-5-3-', '2-3-4-5-2---x---', 'a-a-7-5-6-7-a---', 'b-b-a-7-5---4-5-', '6-a-6-4-5-6-4-2-', '1-3-2-z-1-------'] },
  /* laps on grass: a barn dance on banjos */
  charlton: { key: 55, steps: 180, lead: 'banjo', chordal: 'banjo', scale: MAJOR, chords: '11415511', kick: 'x...x...x...x...', snare: '..x...x...x...x.', hat: '................', low: '1...5...1...5...', comp: '..x...x...x...x.',
    tune: ['1.355.6.5.35321.', '1.355.6.a.6.5.3.', '4.466.a.6.46542.', '5.355.6.5.321.3.', '2.244.5.4.24567.', 'b.ba7.5.6.7.5.4.', '3.566.a.c.ba653.', '5.6.7.b.a---....'] },
  /* the tough one: rock */
  hilly: { key: 57, steps: 176, lead: 'guitar', chordal: 'guitar', scale: MAJOR, chords: '11441545', kick: 'x.....x.x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', low: '1.1.1.1.1.1.1.1.', comp: 'x..x..x.x..x..x.',
    tune: ['1.1.3.5.6.5.3.1.', '1.1.3.5.6.5.....', '4.4.6.a.b.a.6.4.', '4.4.6.a.b---a---', '5.5.a.a.c.b.a.5.', '7.7.b.b.d.c.b.7.', '6.6.a.a.c.a.6.a.', 'b-b-b-b-c-b-a-7-'] },
  /* smooth laps of the park: whistling and a ukulele */
  dulwich: { key: 67, steps: 172, lead: 'whistle', chordal: 'pluck', scale: MAJOR, chords: '16251641', kick: 'x.......x.......', snare: '....x.......x..x', hat: '..x...x...x...x.', low: '1.....5.1...5...', comp: 'x.xx.xx.x.xx.xx.',
    tune: ['3-5-..a-7-5-..3-', '6-a-..c-b-a-..6-', '4-6-..a-6-4-..2-', '5-7-..b-a-7-..5-', '3.3.5-a-..c-b-a-', 'c.c.b-a-..6-5-6-', 'a.a.6-4-..6-a-b-', 'a---..5-a---....'] },
  /* winding paths: swing */
  peckham: { key: 60, steps: 182, swing: .3, lead: 'brass', chordal: 'piano', scale: MAJOR, chords: '14151451', kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x...x.x.x...x.x.', low: '1...3...5...6...', comp: '..x...x...x.....',
    tune: ['1.3.5.6.a...6.5.', '4.6.a.b.c...a.6.', '5.a.c.b.a...5.3.', '2.4.5.7.b.......', 'c.cb.a.5.6.5.3..', 'd.dc.a.6.a.6.4..', 'b.ba.7.5.7.b.7..', 'a..5..3..1......'] },
  /* out along the river: a sailors' dance on the accordion */
  thamespath: { key: 60, steps: 188, lead: 'accordion', chordal: 'accordion', scale: MAJOR, chords: '11514151', kick: 'x.......x.......', snare: '....x.......x...', hat: '................', low: '1.......5.......', comp: '....x.......x...',
    tune: ['1---3-5-a---5-3-', '5---3-4-5---3---', '2---4-5-7---5-4-', '3---2-3-1---x---', 'a-a-6-6-a---6---', '5-5-3-3-5---3---', '4-4-2-2-7---b---', 'a-5-3-2-1-------'] },
  /* round the lake and past the big house: piano dance music */
  bexley: { key: 63, steps: 190, lead: 'piano', chordal: 'piano', scale: MAJOR, chords: '64156415', kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', low: '..1..1..1..1..8.', comp: 'x..x..x...x.x...',
    tune: ['..c.c..c..b.a...', '..a.a..a..6.a...', '..5.5..5..a.b.c.', '..b.b..b..7.5...', 'c--c--b-a--6----', 'a--a--6-a--c----', 'c--c--b-a--5----', 'b--b--c-b-------'] },
  /* the altitude camp in Kenya: bright, dancing guitars */
  kenya: { key: 64, steps: 184, lead: 'pluck', chordal: 'pluck', scale: MAJOR, chords: '14511451', kick: 'x...x...x...x...', snare: '......x.....x.x.', hat: 'x.xxx.xxx.xxx.xx', low: '1..3..5...8.5.3.', comp: '..x..x..x..x..x.',
    tune: ['5.35a.5.35a.b.a.', '6.46a.6.46a.c.a.', '7.57b.7.57b.d.b.', 'a.5.3.5.a-..5.6.', 'c.ac5.c.ac5.a.c.', 'd.cd6.a.cda.6.4.', 'b.7b5.7.b.d.b.7.', 'a.5.a.b.a---....'] },
  /* the party after the altitude camp: quick, happy guitars over a big beat */
  party: { key: 67, steps: 236, lead: 'steel', chordal: 'pluck', scale: MAJOR, chords: '14151451', kick: 'x...x...x...x...', snare: '...x..x....x..x.', hat: 'x.xxx.xxx.xxx.xx', low: '1..5..8.1..5.86.', comp: '..xx..x...xx..x.',
    tune: ['5.a.c.a.5.a.b.c.', 'd.c.a.6.a--.....', 'b.b.d.b.7.b.c.d.', 'e.d.c.b.a--.5.5.', '3.5.a.5.3.5.a.c.', 'd.d.c.a.6.a.c.d.', 'e-d-c-b-d-c-b-7-', 'a.a.a.5.a---....'] }
};
