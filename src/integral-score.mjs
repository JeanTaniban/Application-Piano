/** Fidelity-first projection of MusicXML-derived piano score events.
 * Does not invent notes, chords or durations. Unsupported repeat structures
 * are rejected instead of quietly producing a wrong performance.
 */
const has=(measure,kind,value)=>(measure?.markers||[]).some(x=>
  kind==='ending'?x.ending?.type==='start'&&x.ending.number?.split(',').map(s=>s.trim()).includes(String(value))
    :x.repeat===value);

export function performanceOrder(score) {
 const measures=score?.measures;
 if(!Array.isArray(measures)||!measures.length)throw new RangeError('Partition vide');
 const result=[];
 let implicitStart=0;
 for(let i=0;i<measures.length;){
  if(has(measures[i],'repeat','forward')){
   const start=i;let end=-1;
   for(let j=start+1;j<measures.length;j++){
    if(has(measures[j],'repeat','forward'))throw new RangeError('Reprises imbriquées non gérées');
    if(has(measures[j],'repeat','backward')){end=j;break;}
   }
   if(end<0)throw new RangeError('Reprise avant sans fin');
   const repeat=(measures[end].markers||[]).find(x=>x.repeat==='backward');
   if(Number(repeat?.times||2)!==2)throw new RangeError('Nombre de reprises non géré');
   let first=-1;
   for(let j=start;j<=end;j++)if(has(measures[j],'ending',1)){first=j;break;}
   const second=has(measures[end+1],'ending',2)?end+1:-1;
   if(first>=0&&second<0)throw new RangeError('Première fin sans seconde');
   if(second>=0&&!((measures[second].markers||[]).some(x=>x.ending?.number==='2'&&['stop','discontinue'].includes(x.ending.type))))
      throw new RangeError('Seconde fin longue non gérée');
   for(let j=start;j<=end;j++)result.push(j);
   if(first>=0){
    for(let j=start;j<first;j++)result.push(j);
    result.push(second);i=second+1;
   } else{
    for(let j=start;j<=end;j++)result.push(j);
    i=end+1;
   }
   implicitStart=i;
  }else{
   if(has(measures[i],'repeat','backward')){
     // Some classical scores omit the opening repeat barline: repeat
     // from the beginning of the current section (e.g. Mozart K.545).
     const end=i;
     const repeat=(measures[end].markers||[]).find(x=>x.repeat==='backward');
     if(Number(repeat?.times||2)!==2)throw new RangeError('Nombre de reprises non géré');
     if((measures[end].markers||[]).some(x=>x.ending))
       throw new RangeError('Fin alternative implicite non gérée');
     result.push(end);
     for(let j=implicitStart;j<=end;j++)result.push(j);
     implicitStart=end+1;
     i++;
     continue;
   }
   if(has(measures[i],'ending',1)||has(measures[i],'ending',2))
     throw new RangeError('Fin alternative non associée');
   result.push(i++);
  }
  if(result.length>measures.length*8)throw new RangeError('Reprises excessives');
 }
 return result;
}
export function checkSource(score) {
 if(score?.schema!==1||!Array.isArray(score.measures)||score.measureCount!==score.measures.length)
   throw new RangeError('Archive MusicXML invalide');
 if(!score.sourceUrl||!score.license)throw new RangeError('Provenance manquante');
 let count=0;
 for(const [index,bar] of score.measures.entries()){
   if(!Array.isArray(bar.notes)||!Array.isArray(bar.rests)||!Array.isArray(bar.markers))
      throw new RangeError('Mesure sans événements');
   if(index!==bar.order)throw new RangeError('Ordre des mesures invalide');
   for(const n of bar.notes){
     if(!Number.isInteger(n.midi)||n.midi<21||n.midi>108||!Number.isFinite(n.t)||n.t<0||
       !Number.isFinite(n.d)||n.d<0||![1,2].includes(n.staff)||typeof n.voice!=='string')
       throw new RangeError('Note non gérée, mesure '+bar.number);
     count++;
   }
 }
 if(count!==score.noteCount)throw new RangeError('Notes source manquantes');
 return {measures:score.measures.length,notes:count};
}
export function timelineFromSource(score,{hands=2}={}) {
 checkSource(score);
 if(![1,2].includes(hands))throw new RangeError('Une ou deux mains uniquement');
 const order=performanceOrder(score),steps=[],bars=[],barStarts=[];
 for(const [playIndex,sourceIndex] of order.entries()){
   const bar=score.measures[sourceIndex];
   const notes=bar.notes.filter(n=>hands===2||n.staff===1);
   const active=notes.filter(n=>!(n.ties||[]).includes('stop'));
   const byTime=new Map();
   for(const [idx,n] of active.entries()){
     // Untimed grace notes are distinct attacks, unless specifically chord-tagged.
     const key=n.grace?'g:'+n.t+':'+n.voice+':'+n.staff+':'+(n.chord?idx-1:idx)
                         :'n:'+Math.round(n.t*1e6);
     if(!byTime.has(key))byTime.set(key,{at:n.t,grace:!!n.grace,notes:[],order:idx});
     byTime.get(key).notes.push(n);
   }
   const events=[...byTime.values()].sort((a,b)=>a.at-b.at||(a.grace?-1:1)-(b.grace?-1:1)||a.order-b.order);
   barStarts.push(steps.length);
   bars.push({sourceIndex,playIndex,number:bar.number,steps:events.length,
              meter:bar.meter,keyFifths:bar.keyFifths,length:bar.length});
   for(const event of events){
     const pitches=[...new Set(event.notes.map(n=>n.midi))].sort((a,b)=>a-b);
     if(pitches.length)steps.push({playIndex,sourceIndex,measure:bar.number,at:event.at,
       grace:event.grace,pitches,notes:event.notes,
       duration:Math.max(...event.notes.map(n=>n.d))});
   }
 }
 return {title:score.title,composer:score.composer,license:score.license,
         sourceUrl:score.sourceUrl,source:score,hands,order,steps,bars,barStarts};
}
export function releasePitches(current,next) {
 const previous=new Set(current?.pitches||[]);
 return (next?.pitches||[]).filter(n=>previous.has(n));
}

/** Accept only pitches already sounding according to the notated source.
 * This prevents a resonating previous piano note from being counted as an
 * unexpected key, without trusting random stray pitches.
 * Duration is interpreted solely to decide which previous tones may ring;
 * the pianist is NOT graded on tempo or duration.
 */
export function allowedSustain(game,stepIndex) {
 if(!game?.steps||!game.bars||!Number.isInteger(stepIndex)||stepIndex<0||stepIndex>=game.steps.length)
   throw new RangeError('Étape de maintien invalide');
 const beats=[0];
 for(const bar of game.bars)beats.push(beats.at(-1)+bar.length);
 const target=game.steps[stepIndex];
 const at=beats[target.playIndex]+target.at;
 const expected=new Set(target.pitches);
 const allowed=new Set();
 for(let i=stepIndex-1;i>=0;i--){
  const prior=game.steps[i],start=beats[prior.playIndex]+prior.at;
  if(at-start>16)break; // Bounded look-back for sustained whole notes
  for(const note of prior.notes){
   if(note.d>0&&start+note.d>at+1e-5&&!expected.has(note.midi))
     allowed.add(note.midi);
  }
 }
 return [...allowed].sort((a,b)=>a-b);
}
