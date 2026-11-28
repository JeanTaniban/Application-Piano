/**
 * Story progression and pedagogical excerpts of 30 public-domain pieces.
 * Nota's melody arrangements and all accompanying triads are original study
 * versions: not a reproduction of recent editions, recordings or MIDI files.
 * Durations are shown but never checked against the pianist's playing time.
 */
import { CATALOG } from './story-catalog.mjs';

const PITCH_CLASS = Object.freeze({C:0,D:2,E:4,F:5,G:7,A:9,B:11});
function parsePitch(token) {
  const match=/^([A-G])([#b]?)(-?\d)$/.exec(token);
  if(!match) throw new RangeError(`Note invalide : ${token}`);
  return (Number(match[3])+1)*12 + PITCH_CLASS[match[1]] + (match[2]==='#'?1:match[2]==='b'?-1:0);
}
const CHORD_QUALITY = Object.freeze({'':[0,4,7],m:[0,3,7],dim:[0,3,6]});
function chordFor(symbol) {
  const match=/^([A-G])([#b]?)(m|dim)?$/.exec(symbol);
  if(!match)throw new RangeError(`Accord invalide : ${symbol}`);
  const root=parsePitch(match[1]+match[2]+'3');
  // Keep the left hand mostly in C3–B3; A/B voicings move to octave 2.
  const bassRoot=root>=57?root-12:root;
  return CHORD_QUALITY[match[3]||''].map(offset=>bassRoot+offset);
}
const RHYTHMS={
  1:[[4]],
  2:[[2,2],[3,1]],
  3:[[1,1,2],[2,1,1],[1,2,1]],
  4:[[1,1,1,1],[1,0.5,0.5,2],[2,0.5,0.5,1],[0.5,0.5,1,2]],
  5:[[1,0.5,0.5,1,1],[0.5,0.5,1,1,1]],
  6:[[0.5,0.5,0.5,0.5,1,1]],
  7:[[0.5,0.5,0.5,0.5,0.5,0.5,1]],
  8:[[0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5]],
};
function preparePiece(piece, index) {
  const chords=piece.harmony.split(/\s+/).map(chordFor);
  if(chords.length!==piece.bars.length||piece.bars.length<4)throw new RangeError(`Mesures/accords incorrects : ${piece.id}`);
  const right=[],durations=[],measureStarts=[],measureLengths=[];
  for(const [measure,bar] of piece.bars.entries()) {
    const notes=bar.trim().split(/\s+/).map(parsePitch);
    const possible=RHYTHMS[notes.length];
    if(!possible)throw new RangeError(`Mesure non supportée : ${piece.id} #${measure+1}`);
    const rhythm=possible[measure%possible.length];
    if(rhythm.reduce((a,b)=>a+b,0)!==4)throw new RangeError('Mesure autre que 4/4');
    measureStarts.push(right.length);measureLengths.push(notes.length);
    right.push(...notes);durations.push(...rhythm);
  }
  if(right.some(m=>m<21||m>108)||chords.flat().some(m=>m<21||m>108))throw new RangeError(`Note hors piano : ${piece.id}`);
  return Object.freeze({
    day:index+1,id:piece.id,title:piece.title,origin:piece.composer,
    category:piece.category,tempo:piece.tempo,
    right:Object.freeze(right),durations:Object.freeze(durations),
    measureStarts:Object.freeze(measureStarts),measureLengths:Object.freeze(measureLengths),
    chords:Object.freeze(chords.map(c=>Object.freeze(c))),
  });
}
export const STORY_DAYS=Object.freeze(CATALOG.map(preparePiece));
export function measureAt(day,index) {
  if(!day||!Number.isInteger(index)||index<0||index>=day.right.length)throw new RangeError('Étape musicale invalide');
  // A short linear search is faster than a binary search for our 6-12 measures.
  for(let m=day.measureStarts.length-1;m>=0;m--)if(index>=day.measureStarts[m])return m;
  throw new RangeError('Mesure introuvable');
}
export function expectedAt(day,index,hands) {
  const right=day.right[index];
  const m=measureAt(day,index);
  const first=index===day.measureStarts[m];
  const displayLeft=hands===2?day.chords[m]:[];
  const chord=hands===2&&first?displayLeft:[];
  return {right, left:chord.slice(), displayLeft:displayLeft.slice(),
    notes:[...new Set([...chord,right])],
    allowedExtra:hands===2&&!first?displayLeft.slice():[],
    sustainLeft:hands===2&&!first,measure:m,duration:day.durations[index]};
}
export function unlockedDayKey(hands){return `nota-story-unlocked-${hands===2?2:1}`;}
export function readUnlocked(hands,storage){
  try {const n=Number(storage?.getItem(unlockedDayKey(hands)));return Number.isInteger(n)&&n>=1?Math.min(STORY_DAYS.length,n):1;}
  catch {return 1;}
}
export function saveUnlocked(hands,day,storage){
  const value=Math.max(readUnlocked(hands,storage),Math.min(STORY_DAYS.length,day+1));
  try {storage?.setItem(unlockedDayKey(hands),String(value));}catch{/* restricted storage */}
  return value;
}

const DIATONIC_MIDI = new Map([
  [0,[0,'']],[1,[0,'♯']],[2,[1,'']],[3,[1,'♯']],
  [4,[2,'']],[5,[3,'']],[6,[3,'♯']],[7,[4,'']],
  [8,[4,'♯']],[9,[5,'']],[10,[5,'♯']],[11,[6,'']],
]);
const BASE = { treble: 4 * 7 + 2, bass: 2 * 7 + 4 }; // E4 and G2
function staffPitch(midi, clef) {
  const octave=Math.floor(midi/12)-1;
  const pitch=DIATONIC_MIDI.get(((midi%12)+12)%12);
  if(!pitch)throw new RangeError('Hauteur incorrecte');
  return {step:octave*7+pitch[0]-BASE[clef],accidental:pitch[1]};
}
function oneStaff(clef, midis, bottom, assets, duration=1) {
  const first = bottom - 80;
  const staffLines = Array.from({length:5}, (_,i) => `<line x1="24" x2="336" y1="${first+i*20}" y2="${first+i*20}" stroke="#869b97" stroke-width="1.7"/>`).join('');
  const clefImage = clef === 'treble'
    ? `<image href="${assets['treble.svg']}" x="43" y="${bottom-119}" width="61" height="136"/>`
    : `<image href="${assets['bass.svg']}" x="42" y="${bottom-89}" width="62" height="74"/>`;
  const notesInfo=midis.map(m=>staffPitch(m,clef));
  const steps=notesInfo.map(n=>n.step);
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
    const stemDown=s>=5;
    const stemX=stemDown?x-13:x+13;
    const stemEnd=stemDown?y+48:y-48;
    const stem=duration===4?'':`<line x1="${stemX}" y1="${y}" x2="${stemX}" y2="${stemEnd}" stroke="#173c42" stroke-width="2.3"/>`;
    const hollow=duration>=2;
    const flag=duration<=0.5?`<path d="M ${stemX} ${stemEnd} q ${stemDown?-18:22} ${stemDown?-8:15} ${stemDown?-17:0} ${stemDown?-22:30}" fill="none" stroke="#173c42" stroke-width="2.8"/>`:'';
    const accidental=notesInfo[i].accidental?`<text x="${x-29}" y="${y+10}" font-size="29" fill="#173c42">${notesInfo[i].accidental}</text>`:'';
    return `${stem}${flag}${accidental}<ellipse cx="${x}" cy="${y}" rx="14" ry="9" transform="rotate(-20 ${x} ${y})" fill="${hollow?'#fff':'#173c42'}" stroke="#173c42" stroke-width="2.5"/>`;
  }).join('');
  return { content: staffLines+clefImage+ledger+notes, positions: steps.map(s=>bottom-s*10) };
}
/** Render one or two real staves with ledger lines. No DOM access in the renderer. */
export function storySvg(expected, hands, assets) {
  const top = oneStaff('treble', [expected.right], 145, assets, expected.duration||1);
  const bass = hands === 2 ? oneStaff('bass', expected.displayLeft || expected.left, 323, assets) : null;
  const positions = [...top.positions, ...(bass?.positions || []), 15];
  // Avoid clipping both high and low ledger notes without shrinking note size.
  const yMin = Math.min(0,...positions)-22;
  const yMax = Math.max(hands===2?345:185,...positions)+20;
  const labels = hands===2 ? '<text x="12" y="25" font-size="10" fill="#527771">MAIN DROITE</text><text x="12" y="210" font-size="10" fill="#527771">MAIN GAUCHE</text>' : '<text x="12" y="25" font-size="10" fill="#527771">MAIN DROITE</text>';
  const noteText = hands===2 && expected.sustainLeft ? '<text x="188" y="231" font-size="11" fill="#527771">Accord précédent à maintenir</text>' : '';
  return {viewBox:`0 ${yMin} 360 ${yMax-yMin}`, html:`<rect x="0" y="${yMin}" width="360" height="${yMax-yMin}" fill="transparent"/>${labels}${top.content}${bass ? (expected.sustainLeft ? `<g opacity="0.48">${bass.content}</g>`:bass.content):''}${noteText}`};
}
