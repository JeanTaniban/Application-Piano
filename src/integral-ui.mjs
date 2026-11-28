import {timelineFromSource,releasePitches,allowedSustain} from './integral-score.mjs';
import {renderPage,pagesCount,pageForStep} from './integral-render.mjs';
import {ScoreMatch} from './score-match.mjs';
import {PianoPolyphonic} from './polyphonic.mjs';

const $=id=>document.getElementById(id);
const nfr=['Do','Do♯','Ré','Ré♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
const label=n=>nfr[(n%12+12)%12]+(Math.floor(n/12)-1);
const persistedKey=h=>'nota-integral-progress-'+h;
let source=null,game=null,hands=1,current=0,page=0,follow=true;
let model=null,poly=null,running=false,blocked=false,tried=0,previewing=false;
let audioContext=null,playing=[],endTimer=null,manual=new Set();
let matcher=new ScoreMatch(),latest='',busy=false;
function status(message){$('message').textContent=message;}
function loadIndex(h){
 try{return Math.max(0,Number.parseInt(localStorage.getItem(persistedKey(h))||'0',10)||0);}catch{return 0;}
}
function saveIndex(){try{localStorage.setItem(persistedKey(hands),String(current));}catch{/* restricted storage */}}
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
 current=Math.min(loadIndex(h),game.steps.length);
 tried=0;blocked=current>=game.steps.length;matcher.reset(true,pending());
 follow=true;page=blocked?pagesCount(game)-1:pageForStep(game,current);manual.clear();
 $('one').classList.toggle('selected',hands===1);
 $('two').classList.toggle('selected',hands===2);
 draw();
 status('Prêt. Pour valider les accords, active le microphone polyphonique ou le clavier de secours.');
}
function draw(){
 if(!game)return;
 const count=pagesCount(game),d=renderPage(game,{page,current});
 $('canvas').innerHTML=d.svg;
 $('pageNum').textContent=(page+1)+' / '+count;
 $('previous').disabled=page===0;
 $('next').disabled=page>=count-1;
 $('follow').textContent=follow?'Suivi automatique ✓':'Recentrer / suivre';
 const step=blocked&&current>=game.steps.length?null:game.steps[current];
 $('progress').textContent=step?'Mesure '+step.measure+' · Étape '+(current+1)+'/'+game.steps.length:'Œuvre terminée · '+game.steps.length+' attaques';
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
 if(current>=game.steps.length){
   stopMicro();blocked=true;current=game.steps.length;saveIndex();
   draw();status('Partition parcourue ! Toutes les attaques ont été validées.');return;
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
 if(blocked&&current>=game.steps.length){status('Œuvre terminée. Clique sur Réessayer pour recommencer.');return;}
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
$('retry').onclick=()=>{if(!game)return;if(current>=game.steps.length){current=0;page=0;follow=true;saveIndex();}blocked=false;tried=0;matcher.reset(true,pending());draw();status('Nouvel essai : relâche les touches.');};
$('mic').onclick=toggleMicro;$('preview').onclick=previewPage;
$('fullscreen').onclick=requestLandscape;
$('manualSubmit').onclick=()=>submit([...manual],'manuel');
$('scroller').addEventListener('touchstart',()=>{follow=false;},{passive:true});
$('scroller').addEventListener('wheel',()=>{follow=false;},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPreview();stopMicro();}});
window.addEventListener('beforeunload',()=>{stopPreview();stopMicro();});
try{
 const response=await fetch('/api/score/fuer-elise',{cache:'no-store'});
 if(!response.ok)throw Error('HTTP '+response.status);
 source=await response.json();
 if(source.measureCount!==106||source.noteCount!==815)throw Error('Source non conforme');
 setMode(1);
 // Import the pinned model independently; no CDN fallback.
 void import('/vendor/pitchplease/pitchplease.js')
  .then(m=>{model=m.create;})
  .catch(()=>{status('Partition prête. Modèle micro absent : installe PitchPlease depuis Termux, ou utilise le clavier de secours.');});
}catch(error){status('Impossible de charger l’édition de référence : '+error.message);$('mic').disabled=true;}
