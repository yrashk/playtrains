// Traditional carols, all long out of copyright, arranged here from scratch.
// Notes: g a b = below middle C, C..B = middle octave, C' = octave above, R = rest; the number is beats.
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const notes = s => s.trim().split(/[\s|]+/).map(x => {
  const [, n, sharp, up, d] = x.match(/^([A-Ga-gR])(#?)('?)([\d.]+)$/); if (n === 'R') return [null, +d];
  return [(n === n.toUpperCase() ? 60 : 48) + STEP[n.toUpperCase()] + (sharp ? 1 : 0) + (up ? 12 : 0), +d];
});
const song = (name, beats, pace, chords, tune) => {
  const at = new Map(); let t = 0;
  for (const [m, d] of notes(tune)) { if (m !== null) { const k = Math.floor(t * 2 + 1e-6); at.set(k, [...(at.get(k) ?? []), [m, d, t * 2 - k]]); } t += d; }
  const bars = chords.trim().split(/\s+/); return { name, beats, pace, bars, at, length: t, steps: bars.length * beats * 2 };
};
const deck = 'G1.5 F.5 E1 D1 | C1 D1 E1 C1 |', tree = 'C.75 C.25 C1 D1 | E.75 E.25 E1.5 E.5 | D.5 E.5 F1 b1 |', king = 'C1 C1 C1 D1 | C1 C1 g2 | a1 g1 a1 b1 | C2 C2 |';
export const SONGS = [
  song('Jingle Bells', 4, 1, 'C C C C F C D G C C C C F C G C C C C F F G G C C C C F F G G C', `
    E1 E1 E2 | E1 E1 E2 | E1 G1 C1.5 D.5 | E4 | F1 F1 F1.5 F.5 | F1 E1 E1 E.5 E.5 | E1 D1 D1 E1 | D2 G2 |
    E1 E1 E2 | E1 E1 E2 | E1 G1 C1.5 D.5 | E4 | F1 F1 F1.5 F.5 | F1 E1 E1 E.5 E.5 | G1 G1 F1 D1 | C4 |
    g1 E1 D1 C1 | g3 g.5 g.5 | g1 E1 D1 C1 | a4 | a1 F1 E1 D1 | b4 | G1 G1 F1 D1 | E4 |
    g1 E1 D1 C1 | g4 | g1 E1 D1 C1 | a3 a1 | a1 F1 E1 D1 | G1 G1 G1 G1 | A1 G1 F1 D1 | C2 G2`),
  song('Deck the Halls', 4, 1.02, 'C C G C C C G C G C G G C C F C', `
    ${deck} D.5 E.5 F.5 D.5 E1.5 D.5 | C1 b1 C2 | ${deck} D.5 E.5 F.5 D.5 E1.5 D.5 | C1 b1 C2 |
    D1.5 E.5 F1 D1 | E1.5 F.5 G1 D1 | E.5 F#.5 G1 A.5 B.5 C'1 | B1 A1 G2 | ${deck} A.5 A.5 A.5 A.5 G1.5 F.5 | E1 D1 C2`),
  song('We Wish You a Merry Christmas', 3, 0.95, 'C C F D G E Am Dm C C G Am G C G Dm C', `
    R2 g1 | C1 C.5 D.5 C.5 b.5 | a1 a1 a1 | D1 D.5 E.5 D.5 C.5 | b1 g1 g1 | E1 E.5 F.5 E.5 D.5 | C1 a1 g.5 g.5 | a1 D1 b1 | C2 g1 |
    C1 C1 C1 | b2 b1 | C1 b1 a1 | g2 D1 | E1 D1 C1 | G1 g1 g.5 g.5 | a1 D1 b1 | C2 R1`),
  song('O Christmas Tree', 3, 0.62, 'C C C G C C C G C C G G C C C G C', `
    R2 g1 | ${tree} D1 C1 g1 | ${tree} D1 C1 R.5 G.5 | G.5 E.5 A1.5 G.5 | G.5 F.5 F1.5 F.5 | F.5 D.5 G1.5 F.5 | F.5 E.5 E1 g1 | ${tree} D1 C2`),
  song('Good King Wenceslas', 4, 0.88, 'C C F C C C F C C C F C G G C F C', `
    ${king} ${king} G1 F1 E1 D1 | E1 D1 C2 | a1 g1 a1 b1 | C2 C2 | g1 g1 a1 b1 | C1 C1 D2 | G1 F1 E1 D1 | C2 F2 | C4`),
  song('Joy to the World', 2, 0.6, 'C C G C F G C C C C C C C G G C C G C C', `
    C'1 B.75 A.25 | G1.5 F.5 | E1 D1 | C1.5 G.5 | A1.5 A.5 | B1.5 B.5 | C'1.5 C'.5 | C'.5 B.5 A.5 G.5 | G.75 F.25 E.5 C'.5 | C'.5 B.5 A.5 G.5 | G.75 F.25 E.5 E.5 |
    E.5 E.5 E.5 E.25 F.25 | G1.5 F.25 E.25 | D.5 D.5 D.5 D.25 E.25 | F1.5 E.25 D.25 | C.5 C'1 A.5 | G.75 F.25 E.5 F.5 | E1 D1 | C2 | R2`),
];
export const CHORDS = { C: [48, 52, 55], F: [53, 57, 60], G: [43, 47, 50], D: [50, 54, 57], Dm: [50, 53, 57], E: [52, 56, 59], Em: [52, 55, 59], Am: [45, 48, 52] };

// Other lands: tunes written for this game, in the five-note scales people there love.
export const TUNES = {
  box: [
    song("Santa's Music Box", 3, 0.7, 'C G Am Em F C G G C G Am Em F G C C', `
      E1 G1 C'1 | B2 G1 | A1 C'1 A1 | G3 | F1 A1 F1 | E2 C1 | D1 E1 F1 | D2 G1 |
      E1 G1 C'1 | B2 G1 | A1 C'1 A1 | G2 E1 | F1 E1 D1 | g1 a1 b1 | C3 | C2 R1`),
  ],
  thai: [
    song("Mali's Morning", 4, 0.82, 'C C Am G C Am G C F C Am G C Am G C', `
      E1 G1 A1.5 G.5 | E1 D1 C2 | a1 C1 D1.5 E.5 | D3 g1 | E1 G1 A1 C'1 | A1 G1 E2 | D1 E1 D1 a1 | C4 |
      A1.5 G.5 A1 C'1 | G2 E2 | A1 G1 E1 D1 | D3 E1 | G1 A1 G1 E1 | C1 D1 E2 | D1 E.5 D.5 a1 g1 | C4`),
    song('River Lights', 4, 0.62, 'C Am F G C Am G C', `
      G2 E1 D1 | C2 a2 | C1 D1 E1.5 D.5 | D4 | G2 A1 G1 | E1.5 D.5 C2 | a1 C1 D1 E.5 D.5 | C4`),
    song('Elephant Walk', 4, 0.9, 'C G C G Am C G C', `
      C.5 C.5 E1 G1 E1 | D.5 D.5 g1 D2 | C.5 C.5 E1 G1 A1 | G2 D2 | A.5 G.5 E1 A.5 G.5 E1 | C.5 D.5 E1 G2 | A1 G.5 E.5 D1 a1 | C3 R1`),
  ],
  canada: [
    song('Alouette', 4, 1, 'C C C C C C G G C C C C C C C G C', `
      C1.5 D.5 E1 E1 | D.5 C.5 D.5 E.5 C1 g1 | C1.5 D.5 E1 E1 | D.5 C.5 D.5 E.5 C2 | C.5 C.5 E.5 G.5 G1 G1 | G.5 A.5 G.5 F.5 E1 C1 | g.5 g.5 g.5 g.5 g1 g1 | G1 G1 g2 |
      C1.5 D.5 E1 E1 | D.5 C.5 D.5 E.5 C1 g1 | C1.5 D.5 E1 E1 | D.5 C.5 D.5 E.5 C2 | E.5 G.5 E.5 C.5 E1 G1 | A.5 G.5 E.5 D.5 E2 | C1 E1 G1 E1 | D.5 E.5 D.5 C.5 D1 g1 | C4`),
    song("Cedar's Reel", 4, 1.1, 'C F C G C F G C Am F C G C F G C', `
      G.5 E.5 C.5 E.5 G.5 C'.5 G.5 E.5 | F.5 A.5 C'.5 A.5 F1 A1 | G.5 E.5 C.5 E.5 G1 E1 | D.5 E.5 F.5 D.5 b1 g1 | G.5 E.5 C.5 E.5 G.5 C'.5 G.5 E.5 | F.5 A.5 C'.5 A.5 F1 A1 | G.5 F.5 E.5 D.5 b.5 C.5 D.5 b.5 | C1 E1 C2 |
      A.5 C'.5 A.5 E.5 A1 A1 | F.5 A.5 F.5 C.5 F1 F1 | E.5 G.5 E.5 C.5 E1 G1 | D.5 E.5 D.5 b.5 g2 | C.5 D.5 E.5 G.5 C'1 G1 | A.5 G.5 F.5 A.5 G1 E1 | F.5 E.5 D.5 b.5 g.5 a.5 b.5 D.5 | C4`),
    song('Tide Song', 3, 0.62, 'C Am F G C Am G C', `
      E2 G1 | C'2 A1 | A1 G1 F1 | D3 | E2 G1 | A2 E1 | D1 E1 b1 | C3`),
  ],
  california: [
    song("Coming Round the Mountain", 4, 1.05, 'F F F C F G C F F F F C F G C F', `
      F.5 F.5 F.5 F.5 D.5 C.5 a.5 C.5 | F3 F.5 G.5 | A.5 A.5 A.5 A.5 C'.5 A.5 G.5 F.5 | G3 C'.5 C'.5 | A.5 A.5 A.5 A.5 G.5 F.5 F.5 E.5 | D.5 D.5 D.5 D.5 G.5 F.5 E.5 D.5 | C.5 C.5 C.5 C.5 F.5 E.5 D.5 E.5 | F2 A1 C'1 |
      A1 F1 C1 F1 | A.5 G.5 F1 C2 | A1 A1 C'.5 A.5 G.5 F.5 | G3 C'1 | A1 A1 G.5 F.5 F.5 E.5 | D1 D1 G1 D1 | C.5 D.5 E.5 F.5 G.5 F.5 E.5 D.5 | F4`),
    song('Clementine', 3, 0.8, 'C C C G F C G C', `
      C1 g1 E1 | E1 C1 C.5 E.5 | G1 G1 F.5 E.5 | D2 D.5 E.5 | F1 F1 E.5 D.5 | E1 C1 C.5 E.5 | D1 g1 b.5 D.5 | C3`),
    song("Sunny's Ride", 4, 0.95, 'C Am F G C Am F G F C G Am F C G C', `
      E.5 G1 G.5 A.5 G.5 E1 | C.5 E1 E.5 G.5 E.5 C1 | F.5 A1 A.5 C'.5 A.5 F1 | G3 E.5 F.5 | G.5 C'1 C'.5 B.5 G.5 E1 | E.5 A1 A.5 G.5 E.5 C1 | F.5 A1 G.5 F.5 E.5 D1 | G2 D1 E1 |
      F1 A.5 C'1 A.5 F1 | E1 G.5 C'1 G.5 E1 | D1 G.5 B1 G.5 D1 | C1 E.5 A1 E.5 C1 | F.5 E.5 F.5 A.5 C'1 A1 | G.5 E.5 C.5 E.5 G2 | D.5 E.5 F.5 D.5 b1 D1 | C4`),
  ],
  ukraine: [
    song('Shchedryk', 3, 1.02, 'Am Am Am Am F F Am Am Dm Dm Am Am E E Am Am', `
      C'1 B.5 C'.5 A1 | C'1 B.5 C'.5 A1 | C'1 B.5 C'.5 A1 | C'1 B.5 C'.5 A1 | C'1 B.5 C'.5 A1 | C'1 B.5 C'.5 A1 | C1 C.5 D.5 E1 | A2 G1 |
      F1 F.5 G.5 A1 | D'1 C'.5 B.5 A1 | E1 E.5 F.5 G1 | A1 G.5 F.5 E1 | E.5 F.5 G.5 A.5 B1 | B1 A.5 G.5 E1 | C'1 B.5 C'.5 A1 | A3`),
    song("Sonia's Song", 3, 0.8, 'C F C G C F G C Am Dm G C Am F G C', `
      E1 G1 E1 | F1 A1 F1 | E1 G1 C'1 | B2 G1 | C'1 G1 E1 | A1 F1 A1 | G1 F1 D1 | C3 |
      E1 A1 C'1 | A1 F1 D1 | G1 B1 G1 | E3 | C'1 A1 E1 | F1 A1 C'1 | B1 G1 D1 | C3`),
    song('Sunflower Dance', 2, 1.0, 'Am Am E Am C G E Am Am Dm E Am C G E Am', `
      A.5 B.5 C'.5 A.5 | A.5 E.5 E1 | E.5 G.5 B.5 G.5 | A1 A1 | C'.5 C'.5 G.5 G.5 | B.5 G.5 D1 | E.5 F.5 G.5 B.5 | A2 |
      E.5 A.5 C'.5 A.5 | F.5 A.5 D'1 | B.5 G.5 E.5 G.5 | A.5 C'.5 E1 | G.5 C'.5 G.5 E.5 | D.5 G.5 B1 | E.5 G.5 B.5 G.5 | A2`),
  ],
  core: [
    song('The Dinosaur Stomp', 4, 0.9, 'C C F C F C G G C C F C F C G C', `
      C1 C1 E1 G1 | A1 G1 E2 | F1 F1 A1 C'1 | G3 E1 | F1 A1 C'1 A1 | G1 E1 C2 | D1 E1 F1 A1 | G4 |
      C1 C1 E1 G1 | A1 G1 E2 | F1 F1 A1 C'1 | G3 E1 | F1 A1 C'1 A1 | G1 E1 C2 | D1 D1 b1 D1 | C4`),
    song('Egg Lullaby', 3, 0.64, 'C Am F G C Am Dm G F C F C Am F G C', `
      G2 E1 | A2 E1 | F1 A1 C'1 | B3 | G2 E1 | A2 C'1 | F1 E1 F1 | D3 | A1 C'1 A1 | G2 E1 | A1 C'1 A1 | G3 | E1 G1 A1 | C'1 A1 F1 | E1 D1 b1 | C3`),
    song('Down, Down, Down', 4, 1, 'C G Am F C F G C F C G C F C G C', `
      C'.5 C'.5 B.5 B.5 A1 G1 | B.5 B.5 A.5 A.5 G2 | A.5 A.5 G.5 G.5 E1 C1 | F1 A1 C'2 | G.5 G.5 E.5 E.5 C1 E1 | F.5 F.5 A.5 A.5 C'1 A1 | G1 B1 D'1 B1 | C'4 |
      A1 C'1 A1 F1 | G1 C'1 G1 E1 | D1 G1 B1 G1 | E1 G1 C'2 | A.5 A.5 G.5 G.5 F1 A1 | G.5 G.5 F.5 F.5 E1 G1 | F1 D1 b1 D1 | C4`),
  ],
  garden: [
    song('The Garden Waltz', 3, 0.72, 'C Am F G C Em F G Am Em F C F C G C', `
      E1 G1 C'1 | B1 A1 E1 | F1 A1 C'1 | B2 G1 | E1 G1 C'1 | B1 G1 E1 | A1 G1 F1 | G3 | C'1 B1 A1 | G2 E1 | A1 G1 F1 | E2 C1 | F1 A1 C'1 | G1 E1 C1 | D1 F1 b1 | C3`),
    song("Lavender's Blue", 3, 0.66, 'C C F F C C G C C C F F C C G C', `
      C1 G1 G1 | G.5 F.5 E.5 D.5 C1 | C1 A1 A1 | A3 | C1 G1 G1 | G.5 F.5 E.5 D.5 C1 | F1 E1 D1 | C3 | C1 G1 G1 | G.5 F.5 E.5 D.5 C1 | C1 A1 A1 | A3 | C1 G1 G1 | G.5 F.5 E.5 D.5 C1 | F1 E1 D1 | C3`),
    song('Dots in the Air', 4, 0.95, 'C F C G Am F G C F C Dm G C F G C', `
      C'.5 G.5 E.5 G.5 C'1 G1 | A.5 F.5 A.5 C'.5 A2 | G.5 E.5 G.5 C'.5 G1 E1 | D1 G1 G2 | A.5 C'.5 A.5 E.5 A1 C'1 | A.5 F.5 A.5 C'.5 F2 | G.5 B.5 D'.5 B.5 G1 B1 | C'4 |
      A1 C'.5 A.5 F1 A1 | G1 E.5 G.5 C'2 | F1 A.5 F.5 D1 F1 | G1 B1 D'2 | C'.5 G.5 E.5 G.5 C'1 G1 | A.5 F.5 A.5 C'.5 A2 | G.5 F.5 E.5 D.5 b1 D1 | C4`),
  ],
  moon: [
    song('Au clair de la lune', 4, 0.56, 'C G C C G C C C G C Dm D G C G C', `
      C1 C1 C1 D1 | E2 D2 | C1 E1 D1 D1 | C4 | C1 C1 C1 D1 | E2 D2 | C1 E1 D1 D1 | C4 | D1 D1 D1 D1 | a2 a2 | D1 C1 b1 a1 | g4 | C1 C1 C1 D1 | E2 D2 | C1 E1 D1 D1 | C4`),
    song('Twinkle, Twinkle, Little Star', 4, 0.6, 'C F G C C G C G C F G C', `
      C1 C1 G1 G1 | A1 A1 G2 | F1 F1 E1 E1 | D1 D1 C2 | G1 G1 F1 F1 | E1 E1 D2 | G1 G1 F1 F1 | E1 E1 D2 | C1 C1 G1 G1 | A1 A1 G2 | F1 F1 E1 E1 | D1 D1 C2`),
    song("Luna's Waltz", 3, 0.6, 'C Em F C Am Em F G C Em F Fm C G C C', `
      E1 G1 B1 | B2 G1 | A1 C'1 E'1 | G3 | C'2 B1 | B1 G1 E1 | F1 A1 C'1 | D'3 | E1 G1 B1 | B2 G1 | A1 C'1 E'1 | D#'1 C'1 G#1 | G2 E1 | F1 E1 D1 | C3 | C'3`),
  ],
  japan: [
    song('Sakura Sakura', 4, 0.66, 'Am Am Am F Am E Am F Am E Am Am F E', `
      A1 A1 B2 | A1 A1 B2 | A1 B1 C'1 B1 | A1 B.5 A.5 F2 | E1 C1 E1 F1 | E1 E.5 C.5 b2 | A1 B1 C'1 B1 | A1 B.5 A.5 F2 | E1 C1 E1 F1 | E1 E.5 C.5 b2 | A1 A1 B2 | A1 A1 B2 | E1 F1 B.5 A.5 F1 | E4`),
    song("Sakura's Ride", 4, 1.0, 'C Am F G C Am G C Am Am F C Am F G C', `
      G.5 A.5 G.5 E.5 G1 C'1 | A.5 C'.5 A.5 G.5 E2 | C.5 D.5 F.5 A.5 A1 C'1 | D'1 B.5 A.5 G2 | G.5 A.5 G.5 E.5 G1 C'1 | A.5 C'.5 E'.5 C'.5 A2 | G1 A.5 G.5 D1 E1 | C4 |
      A1 A.5 C'.5 A1 E1 | G.5 A.5 G.5 E.5 E2 | F.5 A.5 C'1 A1 F1 | G1 E.5 D.5 C2 | A1 A.5 C'.5 A1 E1 | F.5 A.5 C'.5 A.5 F1 A1 | G.5 A.5 B.5 D'.5 B1 G1 | C'4`),
    song('Under Mount Fuji', 3, 0.62, 'F C Am E F C Am Am', `
      A2 C'1 | G2 E1 | A1 B1 C'1 | B3 | A1 F1 A1 | G1 E1 C1 | E1 C1 b1 | a3`),
  ],
  norway: [
    song('Morning Mood', 3, 0.72, 'C C C C C Am C C Am Am Am E F F G G', `
      G1 E1 D1 | C1 D1 E1 | G1 E1 D1 | C.5 D.5 E.5 D.5 E1 | G1 E1 G1 | A1 E1 A1 | G1 E1 D1 | C3 |
      C'1 A1 E1 | A1 B1 C'1 | C'1 A1 E1 | E1 G#1 B1 | A1 F1 C1 | F1 A1 C'1 | B1 G1 D1 | G3`),
    song('Hall of the Mountain King', 4, 0.86, 'Am E Am C Am E Am Am Am E Am C Am E Am Am', `
      a.5 b.5 C.5 D.5 E.5 C.5 E1 | D#.5 b.5 D#1 D.5 a#.5 D1 | a.5 b.5 C.5 D.5 E.5 C.5 E.5 A.5 | G.5 E.5 C.5 E.5 G2 | a.5 b.5 C.5 D.5 E.5 C.5 E1 | D#.5 b.5 D#1 D.5 a#.5 D1 | a.5 b.5 C.5 D.5 E.5 C.5 E.5 A.5 | A4 |
      A.5 B.5 C'.5 D'.5 E'.5 C'.5 E'1 | D#'.5 B.5 D#'1 D'.5 A#.5 D'1 | A.5 B.5 C'.5 D'.5 E'.5 C'.5 E'1 | G.5 E.5 C.5 E.5 G2 | A.5 B.5 C'.5 D'.5 E'.5 C'.5 E'1 | D#'.5 B.5 D#'1 D'.5 A#.5 D'1 | A.5 B.5 C'.5 D'.5 E'.5 C'.5 A1 | A4`),
    song("Fjell's Halling", 4, 1.0, 'C G C F C G C C Am Em F C Am G C C', `
      C.5 E.5 G.5 E.5 C'1 G1 | B.5 G.5 D.5 G.5 B1 G1 | C'.5 G.5 E.5 G.5 E1 C1 | F.5 A.5 C'.5 A.5 F1 A1 | G.5 E.5 C.5 E.5 G.5 A.5 G.5 E.5 | D.5 F.5 D.5 b.5 g1 b1 | C.5 E.5 G.5 E.5 C1 E1 | C4 |
      A1 C'.5 A.5 E1 A1 | G1 B.5 G.5 E1 G1 | F.5 A.5 F.5 C.5 F1 A1 | G.5 E.5 C.5 E.5 G2 | A.5 C'.5 A.5 E.5 C1 E1 | D.5 G.5 B.5 G.5 D1 b1 | C.5 E.5 G.5 E.5 C'1 G1 | C4`),
  ],
  china: [
    song('Jasmine Flower', 4, 0.68, 'Am Am C G Am Am C G C F Am C C G Am G', `
      E1 E.5 G.5 A.5 C'.5 C'.5 A.5 | G1 G.5 A.5 G2 | E1 E.5 G.5 A.5 C'.5 C'.5 A.5 | G1 G.5 A.5 G2 | G1 G1 G1 E.5 G.5 | A1 A1 G2 | E1 D.5 E.5 G1 E.5 D.5 | C1 C.5 D.5 C2 |
      E.5 D.5 C.5 E.5 D1.5 E.5 | G1 A.5 C'.5 G2 | D1 E.5 G.5 D.5 E.5 C.5 a.5 | g2 a1 C1 | D1.5 E.5 C.5 D.5 C.5 a.5 | g2 g2 | a1 C1 D1 E1 | g4`),
    song("Long's Ride", 4, 0.98, 'C C Am G C F G C Am Am C G Am F G C', `
      C'.5 A.5 G1 E.5 G.5 A1 | C'1 D'1 C'2 | A.5 C'.5 A.5 G.5 E1 G1 | D3 E1 | G.5 A.5 G.5 E.5 G1 C'1 | A1 C'.5 A.5 G2 | E.5 G.5 E.5 D.5 C1 D1 | C4 |
      a.5 C.5 D.5 E.5 G1 E1 | A1 G.5 A.5 E2 | G.5 A.5 C'1 A1 G1 | D2 G2 | E.5 G.5 A1 C'1 A1 | G1 A.5 G.5 E2 | D1 E.5 D.5 a1 D1 | C4`),
    song('Above the Clouds', 3, 0.6, 'C Am F G C Am G C', `
      G2 A1 | E3 | C1 D1 E1 | D3 | G1 A1 C'1 | A2 G1 | E1 D1 a1 | C3`),
  ],
};
