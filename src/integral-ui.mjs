import {timelineFromSource,releasePitches,allowedSustain} from './integral-score.mjs';
import {buildLessons,MOZART_K545_LESSON_ENDS,readSelected,writeSelected,readUnlocked,readCheckpoint,writeCheckpoint,completeLesson,lessonForSelection} from './integral-chapters.mjs';
import {renderPage,pagesCount,pageForStep} from './integral-render.mjs';
import {ScoreMatch} from './score-match.mjs';
import {PianoPolyphonic} from './polyphonic.mjs';

const PIECES=Object.freeze({
 'fuer-elise':{title:'Für Elise',subtitle:'Beethoven · WoO 59 · OpenScore CC0',written:106,notes:815,performed:127,
  url:'https://github.com/sightreader/sheet-music/blob/master/Beethoven%20-%20Bagatelle%20No.%2025%20%28Fur%20Elise%29.musicxml'},
 'mozart-k545':{title:'Mozart · Sonate n° 16 K.545 · Allegro',subtitle:'Mozart · K.545 · SightReader MIT',written:73,notes:1279,performed:146,
  url:'https://github.com/sightreader/sheet-music/blob/master/Mozart%20-%20Sonata%20No.%2016%20Mvt.%201.musicxml'}
});
const requested=new URLSearchParams(window.location.search).get('piece')||'fuer-elise';
const pieceId=Object.hasOwn(PIECES,requested)?requested:'fuer-elise';
const piece=PIECES[pieceId];
// Für Elise retains every existing saved progress key. Other works are isolated.
const storage=pieceId==='fuer-elise'?localStorage:{
 getItem(k){return localStorage.getItem('nota-'+pieceId+'-'+k);},
 setItem(k,v){localStorage.setItem('nota-'+pieceId+'-'+k,v);}
};
const $=id=>document.getElementById(id);
const nfr=['Do','Do♯','Ré','Ré♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
const label=n=>nfr[(n%12+12)%12]+(Math.floor(n/12)-1);
const persistedKey=h=>'nota-integral-progress-'+h;
let source=null,game=null,hands=1,current=0,page=0,follow=true;
let lessons=[],selection=1,lesson=null;
let model=null,poly=null,running=false,blocked=false,tried=0,previewing=false;
let audioContext=null,playing=[],endTimer=null,manual=new Set();
let matcher=new ScoreMatch(),latest='',busy=false;
function status(message){$('message').textContent=message;}
function loadIndex(h){
 try{return Math.max(0,Number.parseInt(storage.getItem(persistedKey(h))||'0',10)||0);}catch{return 0;}
}
function saveIndex(){
 if(selection==='free'){
  try{storage.setItem(persistedKey(hands),String(current));}catch{/* restricted storage */}
 }else if(lesson)writeCheckpoint(storage,hands,lesson,current);
}
function displayLessons(){
 const select=$('chapter');select.replaceChildren();
 const unlocked=readUnlocked(storage,hands,lessons.length);
 for(const entry of lessons){
  const option=document.createElement('option');
  option.value=String(entry.day);
  option.textContent='Jour '+entry.day+' · '+entry.totalBars+' passages de mesures'+(entry.day>unlocked?' 🔒':'');
  option.disabled=entry.day>unlocked;
  select.appendChild(option);
 }
 const free=document.createElement('option');
 free.value='free';free.textContent='Œuvre entière · mode libre';
 select.appendChild(free);
 select.value=String(selection);
 $('chapterInfo').textContent=selection==='free'
  ? 'Mode libre · '+game.bars.length+' passages de mesures, sans verrouillage. Sauvegarde propre à ce morceau.'
  : 'Jour '+selection+' / '+lessons.length+' · '+lesson.totalBars+' passages de mesures à jouer depuis le début'
    +' · '+lesson.addedBarCount+' nouveau(x) passage(s) depuis le jour précédent.'
    +(unlocked>selection?' · Jour réussi ✓':'');
 $('nextChapter').hidden=selection==='free'||current<lesson.endStep||selection>=lessons.length;
}
function chooseLesson(day,{persist=true}={}){
 if(!game)return;
 if(persist)writeSelected(storage,hands,day,lessons);
 selection=day;
 lesson=lessonForSelection(game,lessons,day);
 current=day==='free'?Math.min(loadIndex(hands),game.steps.length):readCheckpoint(storage,hands,lesson);
 blocked=current>=lesson.endStep;tried=0;manual.clear();
 matcher.reset(true,current<game.steps.length?game.steps[current].pitches:[]);
 follow=true;
 page=pageForStep(game,Math.max(0,Math.min(current,lesson.endStep-1)));
 draw();
 status(blocked?(day==='free'?'Œuvre déjà terminée.':'Jour déjà réussi. Passe au suivant ou rejoue ce jour.')
  :'Prêt. '+(day==='free'?'Œuvre complète disponible.':'Jour '+day+' · notes nouvelles à la suite des précédentes.'));
}

function stopPreview(){
 for(const n of playing){try{n.stop(0);}catch{/* already stopped */}}
 playing=[];if(endTimer)clearTimeout(endTimer);endTimer=null;previewing=false;
}
function stopMicro(){if(poly)poly.stop();poly=null;running=false;$('mic').textContent='Activer le micro';}
function pitchList(step){return (step?.pitches||[]).map(label).join(' + ')||'—';}
function pending(){
 const next=game?.steps[current];
 return next ? next.pitches : [];
}
function setMode(h){
 if(!source)return;
 stopPreview();stopMicro();hands=h;game=timelineFromSource(source,{hands:h});
 lessons=buildLessons(game,pieceId==='mozart-k545'?MOZART_K545_LESSON_ENDS:undefined);
 $('one').classList.toggle('selected',hands===1);
 $('two').classList.toggle('selected',hands===2);
 chooseLesson(readSelected(storage,hands,lessons),{persist:false});
}
function draw(){
 if(!game)return;
 const count=pagesCount(game),d=renderPage(game,{page,current:current>=lesson.endStep?-1:current});
 $('canvas').innerHTML=d.svg;
 $('pageNum').textContent=(page+1)+' / '+count;
 $('previous').disabled=page===0;
 $('next').disabled=page>=count-1;
 $('follow').textContent=follow?'Suivi automatique ✓':'Recentrer / suivre';
 const step=current>=lesson.endStep?null:game.steps[current];
 $('progress').textContent=step?
  (selection==='free'?'Mesure '+step.measure+' · Étape '+(current+1)+'/'+game.steps.length
    :'Jour '+selection+' · Mesure '+step.measure+' · Étape '+(current+1)+'/'+lesson.endStep)
  :(selection==='free'?'Œuvre terminée · '+game.steps.length+' attaques'
    :'Jour '+selection+' réussi · '+lesson.endStep+' attaques');
 displayLessons();
 $('expected').innerHTML=(step?.pitches||[]).map(n=>'<span class="pitch">'+label(n)+'</span>').join('');
 $('retry').disabled=!blocked;
 $('manual').innerHTML='';
 if(step){
   // Pure manual fallback: the user must select every pitch of the current
   // attack; a button alone never counts as an automatic correct answer.
   const extra=[...new Set([...step.pitches,Math.max(21,step.pitches[0]-2),Math.min(108,step.pitches.at(-1)+2)])].sort((a,b)=>a-b);
   for(const midi of extra){
     const b=document.createElement('button');b.type='button';b.textContent=label(midi);
     b.classList.toggle('pressed',manual.has(midi));
     b.onclick=()=>{if(manual.has(midi))manual.delete(midi);else manual.add(midi);drawManual();};
     b.dataset.midi=String(midi);$('manual').appendChild(b);
   }
 }
 if(follow&&d.currentX!==null&&d.currentX!==undefined){
   const scroller=$('scroller'),available=scroller.clientWidth;
   scroller.scrollLeft=Math.max(0,d.currentX-available*.35);
 }
}
function drawManual(){
 for(const b of $('manual').children)b.classList.toggle('pressed',manual.has(Number(b.dataset.midi)));
}
function changePage(delta){
 if(!game)return;
 const n=page+delta;if(n<0||n>=pagesCount(game))return;
 follow=false;page=n;draw();$('scroller').scrollLeft=0;
}
function nextStep(){
 const previous=game.steps[current];
 current++;tried=0;manual.clear();saveIndex();
 if(current>=lesson.endStep){
  stopMicro();blocked=true;current=lesson.endStep;saveIndex();
  if(selection!=='free')completeLesson(storage,hands,selection,lessons.length);
  draw();
  status(selection==='free'?'Œuvre parcourue ! Toutes les attaques ont été validées.'
   :'Jour '+selection+' validé ! La suite est débloquée. Tu peux rejouer ou continuer.');
  return;
 }
 const upcoming=game.steps[current];
 matcher.reset(releasePitches(previous,upcoming).length>0,releasePitches(previous,upcoming));
 if(follow)page=pageForStep(game,current);
 draw();status('Bonne réponse. '+pitchList(upcoming)+' attendu.');
}
function submit(midis,origin){
 if(!game||busy||blocked||previewing)return;
 const step=game.steps[current];
 const given=[...new Set(midis)].sort((a,b)=>a-b);
 const correct=given.length===step.pitches.length&&given.every((n,i)=>n===step.pitches[i]);
 if(correct){status('Juste : '+pitchList(step)+'.');nextStep();}
 else{
   tried++;
   const max=Number($('attempts').value);
   if(max>0&&tried>=max){blocked=true;status('Essais épuisés. Appuie sur Réessayer l’étape.');}
   else status('Notes reçues : '+given.map(label).join(' + ')+'. Recommence.');
   draw();
 }
 if(origin==='micro')manual.clear();
}
function handleFrame(frame){
 if(!running||previewing||blocked||!game)return;
 const step=game.steps[current];
 const result=matcher.evaluate(step.pitches,frame.notes,frame.time,{allowedExtra:allowedSustain(game,current)});
 $('detected').textContent='Détecté : '+frame.notes.filter(n=>n.prob>=.43).sort((a,b)=>b.prob-a.prob).slice(0,8).map(n=>label(n.midi)+' '+Math.round(n.prob*100)+'%').join(', ');
 if(result.kind==='correct')submit(step.pitches,'micro');
 else if(result.kind==='wrong')submit(result.observed,'micro');
}
function micError(error){
 stopMicro();status('Micro indisponible : '+(error?.message||String(error))+
 '. Vérifie le modèle : python scripts/install-pitchplease.py dans Termux.');
}
async function toggleMicro(){
 if(running){stopMicro();status('Micro arrêté.');return;}
 if(blocked&&current>=lesson.endStep){status('Jour terminé. Passe au suivant ou clique sur Réessayer.');return;}
 if(!model){status('Modèle piano absent : installe-le avec python scripts/install-pitchplease.py, puis piano restart.');return;}
 // Detector creation/start is deliberately initiated during the user click.
 poly=new PianoPolyphonic(model,handleFrame,micError);
 busy=true;
 try{
  const started=await poly.start();
  if(!started)throw Error('Démarrage du modèle refusé');
  running=true;matcher.reset(true,pending());$('mic').textContent='Arrêter le micro';
  status('Micro actif · notes reçues et comparées à la partition.');
 }catch(error){micError(error);}
 finally{busy=false;}
}
function ensureAudio(){
 if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();
 if(audioContext.state==='suspended')void audioContext.resume();
 return audioContext;
}
function previewPage(){
 if(previewing){stopPreview();$('preview').textContent='♫ Écouter la page';return;}
 if(!game)return;
 const ctx=ensureAudio(),first=page*6,last=Math.min(game.bars.length,first+6);
 let offset=.08;
 stopPreview();previewing=true;$('preview').textContent='■ Arrêter l’écoute';
 // Use real notated onsets/durations, while applying a fixed practice tempo.
 for(let barIdx=first;barIdx<last;barIdx++){
  const bar=game.bars[barIdx],measure=source.measures[bar.sourceIndex];
  const beats=60/92;
  for(const n of measure.notes){
   if(hands===1&&n.staff!==1)continue;
   const o=ctx.createOscillator(),gain=ctx.createGain();
   const start=ctx.currentTime+offset+n.t*beats;
   const duration=Math.max(.07,Math.min(3,n.d*beats));
   o.type='triangle';o.frequency.value=440*Math.pow(2,(n.midi-69)/12);
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.exponentialRampToValueAtTime(.08/(hands===2?3:2),start+.008);
   gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
   o.connect(gain);gain.connect(ctx.destination);
   o.start(start);o.stop(start+duration+.01);playing.push(o);
  }
  offset+=Math.max(.5,measure.length)*beats;
 }
 endTimer=setTimeout(()=>{stopPreview();$('preview').textContent='♫ Écouter la page';},Math.ceil((offset+.5)*1000));
 status('Lecture de la page · validation désactivée pendant l’écoute.');
}
async function requestLandscape(){
 const root=document.documentElement;
 try{
  if(!document.fullscreenElement&&root.requestFullscreen)await root.requestFullscreen();
  else if(document.fullscreenElement)await document.exitFullscreen();
  if(document.fullscreenElement&&screen.orientation?.lock)await screen.orientation.lock('landscape');
 }catch{status('Chrome refuse de verrouiller le paysage. Tourne le téléphone manuellement.');}
}
$('one').onclick=()=>setMode(1);$('two').onclick=()=>setMode(2);
$('previous').onclick=()=>changePage(-1);$('next').onclick=()=>changePage(1);
$('follow').onclick=()=>{if(!game)return;follow=true;page=current>=game.steps.length?pagesCount(game)-1:pageForStep(game,current);draw();};
$('retry').onclick=()=>{if(!game)return;if(current>=lesson.endStep){current=lesson.startStep;page=pageForStep(game,current);follow=true;saveIndex();}blocked=false;tried=0;matcher.reset(true,pending());draw();status('Nouvel essai : relâche les touches.');};
$('chapter').onchange=()=>{
 const raw=$('chapter').value;
 const value=raw==='free'?'free':Number(raw);
 if(value!=='free'&&(value<1||value>readUnlocked(storage,hands,lessons.length))){
  displayLessons();status('Jour non débloqué.');return;
 }
 stopPreview();stopMicro();chooseLesson(value);
};
$('nextChapter').onclick=()=>{
 if(selection==='free'||current<lesson.endStep||selection>=lessons.length)return;
 stopPreview();stopMicro();chooseLesson(selection+1);
};
$('mic').onclick=toggleMicro;$('preview').onclick=previewPage;
$('fullscreen').onclick=requestLandscape;
$('manualSubmit').onclick=()=>submit([...manual],'manuel');
$('scroller').addEventListener('touchstart',()=>{follow=false;},{passive:true});
$('scroller').addEventListener('wheel',()=>{follow=false;},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPreview();stopMicro();}});
window.addEventListener('beforeunload',()=>{stopPreview();stopMicro();});
try{
 const response=await fetch('/api/score/'+pieceId,{cache:'no-store'});
 if(!response.ok)throw Error('HTTP '+response.status);
 source=await response.json();
 if(source.measureCount!==piece.written||source.noteCount!==piece.notes)throw Error('Source non conforme');
 $('integralTitle').textContent=piece.title+' — édition intégrale';
 $('integralSubtitle').textContent=piece.subtitle+' · version de validation';
 $('chapterTitle').textContent='Parcours progressif · '+piece.title;
 $('warning').textContent='Version expérimentale. '+piece.written+' mesures écrites, '+piece.performed
  +' passages avec les reprises ; hauteurs issues de la partition intégrale. Le rendu reste pédagogique. Rythme NON évalué. Microphone polyphonique à installer dans Termux.';
 $('sourceLink').href=piece.url;
 $('sourceLink').textContent='MusicXML de référence · '+piece.subtitle;
 document.title=piece.title+' · Partition intégrale expérimentale — Nota';
 setMode(1);
 // Import the pinned model independently; no CDN fallback.
 void import('/vendor/pitchplease/pitchplease.js')
  .then(m=>{model=m.create;})
  .catch(()=>{status('Partition prête. Modèle micro absent : installe PitchPlease depuis Termux, ou utilise le clavier de secours.');});
}catch(error){status('Impossible de charger l’édition de référence : '+error.message);$('mic').disabled=true;}
