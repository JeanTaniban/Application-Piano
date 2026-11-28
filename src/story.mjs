/** Public-domain melodies, simplified and arranged specifically for Nota.
 * Scientific pitch names: C4 = MIDI 60. Right hand is a single note per step;
 * left hand plays a triad at the beginning of each 4-step phrase and may sustain it.
 * The aim is pitch recognition, not enforced tempo.
 */
const MELODIES = [
  { id: 'frere-jacques', title: 'Frère Jacques', origin: 'Air traditionnel français',
    tempo: 104, right: [60,62,64,60,60,62,64,60,64,65,67,64,65,67,67,69,67,65,64,60,67,69,67,65,64,60,60,55,60,60,55,60],
    chords: [[48,52,55],[55,59,62],[48,52,55],[55,59,62],[48,53,57],[55,59,62],[48,52,55],[48,52,55]] },
  { id: 'au-clair-de-la-lune', title: 'Au clair de la lune', origin: 'Air traditionnel français',
    tempo: 96, right: [60,60,60,62,64,62,60,64,62,62,60,60,60,60,62,64,62,60,64,62,62,60,62,62,62,62,57,57,60,60,60,60],
    chords: [[48,52,55],[55,59,62],[48,52,55],[48,52,55],[48,53,57],[55,59,62],[48,53,57],[48,52,55]] },
  { id: 'ode-a-la-joie', title: 'Ode à la joie', origin: 'L. van Beethoven — Symphonie n° 9 (thème simplifié et transposé)',
    tempo: 108, right: [64,64,65,67,67,65,64,62,60,60,62,64,64,62,62,64,64,65,67,67,65,64,62,60,60,62,64,62,60,60,60,60],
    chords: [[48,52,55],[55,59,62],[48,52,55],[55,59,62],[48,53,57],[55,59,62],[48,52,55],[48,52,55]] },
  { id: 'brille-petite-etoile', title: 'Ah ! vous dirai-je, maman', origin: 'Air traditionnel — thème également connu comme Twinkle, Twinkle',
    tempo: 90, right: [60,60,67,67,69,69,67,67,65,65,64,64,62,62,60,60,67,67,65,65,64,64,62,62,67,67,65,65,64,64,62,62],
    chords: [[48,52,55],[48,52,55],[48,53,57],[55,59,62],[48,52,55],[55,59,62],[48,53,57],[48,52,55]] },
];

export const STORY_DAYS = Object.freeze(MELODIES.map((m, i) => Object.freeze({
  ...m, day: i + 1,
  right: Object.freeze(m.right),
  chords: Object.freeze(m.chords.map(c => Object.freeze(c))),
})));
export function expectedAt(day, index, hands) {
  if (!day || !Number.isInteger(index) || index < 0 || index >= day.right.length) throw new RangeError('Étape musicale invalide');
  const right = day.right[index];
  const displayLeft = hands === 2 ? day.chords[Math.floor(index / 4)] : [];
  const chord = hands === 2 && index % 4 === 0 ? displayLeft : [];
  return { right, left: chord.slice(), displayLeft: displayLeft.slice(),
    notes: [...new Set([...chord, right])], allowedExtra: hands === 2 && index % 4 !== 0 ? displayLeft.slice() : [],
    sustainLeft: hands === 2 && index % 4 !== 0 };
}
export function unlockedDayKey(hands) { return `nota-story-unlocked-${hands === 2 ? 2 : 1}`; }
export function readUnlocked(hands, storage) {
  try { const n = Number(storage?.getItem(unlockedDayKey(hands))); return Number.isInteger(n) && n >= 1 ? Math.min(STORY_DAYS.length, n) : 1; }
  catch { return 1; }
}
export function saveUnlocked(hands, day, storage) {
  const value = Math.max(readUnlocked(hands, storage), Math.min(STORY_DAYS.length, day + 1));
  try { storage?.setItem(unlockedDayKey(hands), String(value)); } catch { /* private browsing */ }
  return value;
}

const DIATONIC_MIDI = new Map([0,2,4,5,7,9,11].map((p,i) => [p,i]));
const BASE = { treble: 4 * 7 + 2, bass: 2 * 7 + 4 }; // E4 and G2
function staffStep(midi, clef) {
  const octave = Math.floor(midi / 12) - 1;
  const pc = (midi % 12 + 12) % 12;
  const letter = DIATONIC_MIDI.get(pc);
  if (letter === undefined) throw new RangeError('Partition pédagogique diatonique uniquement');
  return (octave * 7 + letter) - BASE[clef];
}
function oneStaff(clef, midis, bottom, assets) {
  const first = bottom - 80;
  const staffLines = Array.from({length:5}, (_,i) => `<line x1="24" x2="336" y1="${first+i*20}" y2="${first+i*20}" stroke="#869b97" stroke-width="1.7"/>`).join('');
  const clefImage = clef === 'treble'
    ? `<image href="${assets['treble.svg']}" x="43" y="${bottom-119}" width="61" height="136"/>`
    : `<image href="${assets['bass.svg']}" x="42" y="${bottom-89}" width="62" height="74"/>`;
  const steps = midis.map(m => staffStep(m, clef));
  const ledgerSteps = new Set();
  for(const s of steps) {
    if(s<=-2) for(let k=-2;k>=s;k-=2) ledgerSteps.add(k);
    if(s>=10) for(let k=10;k<=s;k+=2) ledgerSteps.add(k);
  }
  const ledger = [...ledgerSteps].map(s => `<line x1="184" x2="236" y1="${bottom-s*10}" y2="${bottom-s*10}" stroke="#324a48" stroke-width="2"/>`).join('');
  const notes = steps.map((s,i) => {
    const y = bottom-s*10;
    // offset if two adjacent diatonic pitches belong to the same chord
    const adjacent = steps.some((other,j) => j<i && Math.abs(other-s)===1);
    const x = adjacent ? 220:210;
    const stem = s>=5 ? `<line x1="${x-13}" y1="${y}" x2="${x-13}" y2="${y+48}" stroke="#173c42" stroke-width="2.3"/>` : `<line x1="${x+13}" y1="${y}" x2="${x+13}" y2="${y-48}" stroke="#173c42" stroke-width="2.3"/>`;
    return `${stem}<ellipse cx="${x}" cy="${y}" rx="14" ry="9" transform="rotate(-20 ${x} ${y})" fill="#173c42"/>`;
  }).join('');
  return { content: staffLines+clefImage+ledger+notes, positions: steps.map(s=>bottom-s*10) };
}
/** Render one or two real staves with ledger lines. No DOM access in the renderer. */
export function storySvg(expected, hands, assets) {
  const top = oneStaff('treble', [expected.right], 145, assets);
  const bass = hands === 2 ? oneStaff('bass', expected.displayLeft || expected.left, 323, assets) : null;
  const positions = [...top.positions, ...(bass?.positions || []), 15];
  // Avoid clipping both high and low ledger notes without shrinking note size.
  const yMin = Math.min(0,...positions)-22;
  const yMax = Math.max(hands===2?345:185,...positions)+20;
  const labels = hands===2 ? '<text x="12" y="25" font-size="10" fill="#527771">MAIN DROITE</text><text x="12" y="210" font-size="10" fill="#527771">MAIN GAUCHE</text>' : '<text x="12" y="25" font-size="10" fill="#527771">MAIN DROITE</text>';
  const noteText = hands===2 && expected.sustainLeft ? '<text x="188" y="231" font-size="11" fill="#527771">Accord précédent à maintenir</text>' : '';
  return {viewBox:`0 ${yMin} 360 ${yMax-yMin}`, html:`<rect x="0" y="${yMin}" width="360" height="${yMax-yMin}" fill="transparent"/>${labels}${top.content}${bass ? (expected.sustainLeft ? `<g opacity="0.48">${bass.content}</g>`:bass.content):''}${noteText}`};
}
