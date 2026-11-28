/** 16 leçons CUMULATIVES de Für Elise, basées sur 127 passages de mesures sources.
 * Une leçon ne fabrique aucune note : le lecteur reste le MusicXML archivé.
 */
export const FUR_ELISE_LESSON_ENDS=Object.freeze([4,8,12,16,24,32,40,48,56,64,72,80,88,96,112,127]);
export const MOZART_K545_LESSON_ENDS=Object.freeze([4,8,12,16,24,32,40,48,56,64,76,88,100,116,132,146]);
const NS='nota-integral-chapters-v1';
const key=(hands,kind,day='')=>NS+'-'+hands+'-'+kind+(day===''?'':'-'+day);
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const validHands=h=>h===1||h===2;
const get=(storage,k)=>{try{return storage?.getItem(k)??null;}catch{return null;}};
const set=(storage,k,v)=>{try{storage?.setItem(k,String(v));}catch{/* stockage local indisponible */}};
function integer(storage,k,fallback){
 const raw=get(storage,k);
 if(raw===null||!/^(?:0|[1-9]\d*)$/.test(raw))return fallback;
 const n=Number(raw);return Number.isSafeInteger(n)?n:fallback;
}
export function buildLessons(game,ends=FUR_ELISE_LESSON_ENDS){
 if(!Array.isArray(game?.bars)||!Array.isArray(game?.steps)||!Array.isArray(game?.barStarts)||
    !Array.isArray(ends)||!ends.length||game.bars.length<1||game.barStarts.length!==game.bars.length)
   throw new RangeError('Partition incompatible avec les leçons');
 let previous=0;
 const lessons=[];
 for(const [index,endBar] of ends.entries()){
  if(!Number.isInteger(endBar)||endBar<=previous||endBar>game.bars.length)
   throw new RangeError('Les leçons doivent avancer par mesures entières');
  const endStep=endBar===game.bars.length?game.steps.length:game.barStarts[endBar];
  if(!Number.isInteger(endStep)||endStep<1||endStep>game.steps.length||
      (lessons.length&&endStep<=lessons.at(-1).endStep))
   throw new RangeError('Aucune attaque à apprendre dans cette leçon');
  lessons.push(Object.freeze({day:index+1,startStep:0,endStep,endBar,
   addedFromBar:previous,addedBarCount:endBar-previous,totalBars:endBar,
   totalSteps:endStep,lastSourceMeasure:game.bars[endBar-1].number}));
  previous=endBar;
 }
 if(previous!==game.bars.length)throw new RangeError('La dernière leçon doit terminer toute l’œuvre');
 return Object.freeze(lessons);
}
export function readUnlocked(storage,hands,total){
 if(!validHands(hands)||!Number.isInteger(total)||total<1)throw new RangeError('Progression invalide');
 return clamp(integer(storage,key(hands,'unlocked'),1),1,total);
}
export function readSelected(storage,hands,lessons){
 const raw=get(storage,key(hands,'selected'));
 if(raw==='free')return 'free';
 return clamp(integer(storage,key(hands,'selected'),1),1,readUnlocked(storage,hands,lessons.length));
}
export function writeSelected(storage,hands,day,lessons){
 const max=readUnlocked(storage,hands,lessons.length);
 if(day!=='free'&&(!Number.isInteger(day)||day<1||day>max))throw new RangeError('Jour verrouillé');
 set(storage,key(hands,'selected'),day);
}
export function readCheckpoint(storage,hands,lesson){
 if(!validHands(hands)||!lesson||!Number.isInteger(lesson.endStep))throw new RangeError('Leçon invalide');
 return clamp(integer(storage,key(hands,'checkpoint',lesson.day),lesson.startStep),lesson.startStep,lesson.endStep);
}
export function writeCheckpoint(storage,hands,lesson,index){
 if(!validHands(hands)||!lesson||!Number.isInteger(index)||index<lesson.startStep||index>lesson.endStep)
  throw new RangeError('Étape hors du jour');
 set(storage,key(hands,'checkpoint',lesson.day),index);
}
export function completeLesson(storage,hands,day,total){
 if(!validHands(hands)||!Number.isInteger(day)||day<1||day>total)throw new RangeError('Jour invalide');
 const unlocked=readUnlocked(storage,hands,total);
 if(day>unlocked)throw new RangeError('Jour non débloqué');
 const next=clamp(Math.max(unlocked,day+1),1,total);
 set(storage,key(hands,'unlocked'),next);
 return next;
}
export function lessonForSelection(game,lessons,selection){
 if(selection==='free')return {day:'free',startStep:0,endStep:game.steps.length,
  endBar:game.bars.length,totalBars:game.bars.length,totalSteps:game.steps.length,free:true};
 if(!Number.isInteger(selection)||selection<1||selection>lessons.length)throw new RangeError('Leçon introuvable');
 return lessons[selection-1];
}
