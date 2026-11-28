/** Continuous horizontal piano score for Nota's pitch-at-a-time story mode.
 * Every measure lasts 4 pedagogical beats. The left chord is a whole note.
 * Rhythm is printed but NOT assessed; patterns are adaptations, not critical editions.
 * Pure renderer: no DOM, no audio, no external dependencies.
 */
const SCALE_PCS = new Map([[0,[0,'']],[1,[0,'♯']],[2,[1,'']],[3,[1,'♯']],
  [4,[2,'']],[5,[3,'']],[6,[3,'♯']],[7,[4,'']],[8,[4,'♯']],[9,[5,'']],[10,[5,'♯']],[11,[6,'']]]);
const STAFF_BASE = {treble:30, bass:18}; // E4, E2? See treble E4 index 4*7+2=30; bass G2 2*7+4=18.
const STEP_GAP = 70;
const BAR_GAP = 22;
const START_X = 172;
const TREBLE_BOTTOM = 178;
const BASS_BOTTOM = 378;

function stepForMidi(midi, clef) {
  const key = ((midi % 12) + 12) % 12;
  if (!SCALE_PCS.has(key)) throw new RangeError(`Note incorrecte : ${midi}`);
  return (Math.floor(midi / 12) - 1) * 7 + SCALE_PCS.get(key)[0] - STAFF_BASE[clef];
}
function escapeAttr(str) {
  return String(str).replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));
}
function ledgerLines(step, x, bottom) {
  let out = '';
  if (step <= -2) for (let k = -2; k >= step; k -= 2) out += `<line class="score-ledger" x1="${x-25}" x2="${x+25}" y1="${bottom-k*10}" y2="${bottom-k*10}"/>`;
  if (step >= 10) for (let k = 10; k <= step; k += 2) out += `<line class="score-ledger" x1="${x-25}" x2="${x+25}" y1="${bottom-k*10}" y2="${bottom-k*10}"/>`;
  return out;
}
function accidentalFor(midi,x,y) {
  const pc=((midi%12)+12)%12;
  const accidental=SCALE_PCS.get(pc)?.[1];
  return accidental ? `<text class="score-accidental" x="${x-32}" y="${y+9}" font-size="25" fill="#1d3c3b">${accidental}</text>` : '';
}
function melodyNote(midi,x,bottom,duration=1) {
  const step = stepForMidi(midi,'treble');
  const y=bottom-step*10;
  const down=step>=5;
  const stemX=down?x-12:x+12;
  const stemEnd=down?y+52:y-52;
  const stem=duration===4?'':`<line class="score-stem" x1="${stemX}" y1="${y}" x2="${stemX}" y2="${stemEnd}"/>`;
  const flag=duration<=0.5?`<path class="score-flag" d="M ${stemX} ${stemEnd} q ${down?-20:24} ${down?-8:16} ${down?-18:0} ${down?-26:33}" fill="none" stroke="#1d3c3b" stroke-width="2.5"/>`:'';
  const hollow=duration>=2;
  return `${ledgerLines(step,x,bottom)}${accidentalFor(midi,x,y)}${stem}${flag}<ellipse class="score-notehead ${hollow?'score-hollow':'score-filled'}" cx="${x}" cy="${y}" rx="12.5" ry="8.5" transform="rotate(-20 ${x} ${y})" ${hollow?'style="fill:#fff;stroke:#1d3c3b;stroke-width:2.5"':''}/>`;
}
function wholeChord(midis,x,bottom) {
  const steps=midis.map(m=>stepForMidi(m,'bass'));
  return steps.map((step,i)=>{
    const y=bottom-step*10;
    const adjacent=steps.some((other,j)=>j<i&&Math.abs(other-step)===1);
    const shiftedX=adjacent?x+20:x;
    return `${ledgerLines(step,shiftedX,bottom)}${accidentalFor(midis[i],shiftedX,y)}<ellipse class="score-whole" cx="${shiftedX}" cy="${y}" rx="13" ry="9" transform="rotate(-20 ${shiftedX} ${y})"/><ellipse class="score-whole-hole" cx="${shiftedX}" cy="${y}" rx="8" ry="4.7" transform="rotate(-20 ${shiftedX} ${y})"/>`;
  }).join('');
}
function staffLines(bottom,width) {
  return Array.from({length:5},(_,i)=>`<line class="score-staff-line" x1="28" x2="${width-22}" y1="${bottom-i*20}" y2="${bottom-i*20}"/>`).join('');
}
function svgClef(clef,bottom,assets) {
  const uri=assets[clef==='treble'?'treble.svg':'bass.svg'];
  // Assets are bundled SVG data URLs. They are never generated from user input.
  if (!uri || !String(uri).startsWith('data:image/svg+xml;base64,')) throw new Error('Glyphe musical manquant');
  return clef==='treble'
    ? `<image href="${escapeAttr(uri)}" x="43" y="${bottom-119}" width="61" height="136"/>`
    : `<image href="${escapeAttr(uri)}" x="40" y="${bottom-89}" width="62" height="74"/>`;
}
/** @returns {{html:string,viewBox:string,width:number,height:number,stepXs:number[],initialStep:number}} */
export function renderContinuousScore(day, hands, assets) {
  if (!day || !Array.isArray(day.right) || !day.right.length || (hands !== 1 && hands !== 2)) throw new RangeError('Partition invalide');
  const starts=day.measureStarts||day.right.map((_,i)=>i).filter(i=>i%4===0);
  if(!Array.isArray(starts)||starts[0]!==0||starts.some((s,i)=>i>0&&s<=starts[i-1]))throw new RangeError('Mesures invalides');
  if(hands===2 && (!Array.isArray(day.chords) || day.chords.length!==starts.length)) throw new RangeError('Accords incomplets');
  const count=day.right.length;
  const stepMeasure=[];
  for(let m=0;m<starts.length;m++){
    for(let i=starts[m];i<(starts[m+1]??count);i++)stepMeasure[i]=m;
  }
  if(stepMeasure.length!==count)throw new RangeError('Mesures incomplètes');
  const stepXs=day.right.map((_,i)=>START_X + i*STEP_GAP + stepMeasure[i]*BAR_GAP);
  const width=stepXs[count-1]+108;
  const upper=day.right.map(m=>TREBLE_BOTTOM-stepForMidi(m,'treble')*10);
  const lower=hands===2?day.chords.flatMap(chord=>chord.map(m=>BASS_BOTTOM-stepForMidi(m,'bass')*10)):[];
  const top=Math.min(37,...upper,...lower)-37;
  const bottom=Math.max(hands===2?BASS_BOTTOM+48:TREBLE_BOTTOM+47,...upper,...lower)+25;
  const height=bottom-top;
  let html=`<rect class="score-paper" width="${width}" x="0" y="${top}" height="${height}"/>`;
  html+=staffLines(TREBLE_BOTTOM,width);
  if(hands===2) html+=staffLines(BASS_BOTTOM,width);
  html+=svgClef('treble',TREBLE_BOTTOM,assets);
  if(hands===2) html+=svgClef('bass',BASS_BOTTOM,assets);
  const timeSign=(staffBottom)=>`<text class="score-time" x="109" y="${staffBottom-44}">4</text><text class="score-time" x="109" y="${staffBottom-12}">4</text>`;
  html+=timeSign(TREBLE_BOTTOM);
  if(hands===2) html+=timeSign(BASS_BOTTOM);
  html+=`<text class="score-hand-label" x="29" y="${TREBLE_BOTTOM-105}">MAIN DROITE</text>`;
  if(hands===2) html+=`<text class="score-hand-label" x="29" y="${BASS_BOTTOM-105}">MAIN GAUCHE</text>`;
  for(let i=0;i<count;i++) {
    const x=stepXs[i];
    const extentTop=TREBLE_BOTTOM-99;
    const extentBottom=hands===2?BASS_BOTTOM+8:TREBLE_BOTTOM+8;
    const firstOfMeasure=i===starts[stepMeasure[i]];
    if(firstOfMeasure && i>0) {
      const barX=x-STEP_GAP/2-BAR_GAP/2;
      html+=`<line class="score-bar" x1="${barX}" x2="${barX}" y1="${TREBLE_BOTTOM-80}" y2="${TREBLE_BOTTOM}"/>`;
      if(hands===2) html+=`<line class="score-bar" x1="${barX}" x2="${barX}" y1="${BASS_BOTTOM-80}" y2="${BASS_BOTTOM}"/>`;
    }
    if(firstOfMeasure) html+=`<text class="score-measure-num" x="${x-27}" y="${TREBLE_BOTTOM-88}">${stepMeasure[i]+1}</text>`;
    html+=`<g class="score-beat" data-score-step="${i}">`;
    html+=`<rect class="score-beat-highlight" x="${x-31}" y="${extentTop}" width="62" height="${extentBottom-extentTop}" rx="8"/>`;
    html+=melodyNote(day.right[i],x,TREBLE_BOTTOM,day.durations?.[i]??1);
    if(hands===2 && firstOfMeasure) html+=wholeChord(day.chords[stepMeasure[i]],x,BASS_BOTTOM);
    html+='</g>';
  }
  const endX=stepXs[count-1]+45;
  html+=`<line class="score-bar score-end" x1="${endX}" x2="${endX}" y1="${TREBLE_BOTTOM-80}" y2="${TREBLE_BOTTOM}"/>`;
  if(hands===2) html+=`<line class="score-bar score-end" x1="${endX}" x2="${endX}" y1="${BASS_BOTTOM-80}" y2="${BASS_BOTTOM}"/>`;
  return {html,viewBox:`0 ${top} ${width} ${height}`,width,height,stepXs,initialStep:0};
}

/** Progress following that doesn't hijack a manual scroll gesture. */
export function followOffset(stepXs,step,viewportWidth,contentWidth,position=0.36) {
  const x=stepXs[Math.max(0,Math.min(stepXs.length-1,step))];
  return Math.max(0,Math.min(Math.max(0,contentWidth-viewportWidth),x-viewportWidth*position));
}
