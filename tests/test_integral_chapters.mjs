import assert from 'node:assert/strict';
import {FUR_ELISE_LESSON_ENDS,buildLessons,readUnlocked,readSelected,writeSelected,
 readCheckpoint,writeCheckpoint,completeLesson,lessonForSelection} from '../src/integral-chapters.mjs';
const game={bars:Array.from({length:127},(_,i)=>({number:String(i+1)})),
 barStarts:Array.from({length:127},(_,i)=>i*5),
 steps:Array.from({length:635},()=>({pitches:[60]}))};
const lessons=buildLessons(game);
assert.equal(lessons.length,16);
assert.equal(FUR_ELISE_LESSON_ENDS[9],64);
assert.equal(lessons[0].endStep,20);
assert.equal(lessons[9].endStep,320);
assert.equal(lessons.at(-1).endStep,635);
assert.throws(()=>buildLessons(game,[4,3,127]),/mesures entières/);
assert.throws(()=>buildLessons(game,[4,8]),/dernière leçon/);
const memory=new Map();
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
assert.equal(readUnlocked(storage,1,16),1);
assert.equal(readSelected(storage,1,lessons),1);
assert.throws(()=>writeSelected(storage,1,2,lessons),/verrouillé/);
writeCheckpoint(storage,1,lessons[0],7);
assert.equal(readCheckpoint(storage,1,lessons[0]),7);
assert.equal(readCheckpoint(storage,2,lessons[0]),0);
assert.throws(()=>writeCheckpoint(storage,1,lessons[0],21),/hors du jour/);
assert.equal(completeLesson(storage,1,1,16),2);
assert.equal(readUnlocked(storage,1,16),2);
assert.equal(readUnlocked(storage,2,16),1);
writeSelected(storage,1,2,lessons);
assert.equal(readSelected(storage,1,lessons),2);
assert.equal(readSelected(storage,2,lessons),1);
assert.equal(lessonForSelection(game,lessons,2).endStep,40);
assert.equal(lessonForSelection(game,lessons,'free').endStep,635);
writeSelected(storage,1,'free',lessons);
assert.equal(readSelected(storage,1,lessons),'free');
assert.throws(()=>completeLesson(storage,2,2,16),/non débloqué/);
memory.set('nota-integral-chapters-v1-1-unlocked','9999');
assert.equal(readUnlocked(storage,1,16),16);
memory.set('nota-integral-chapters-v1-1-checkpoint-1','-100');
assert.equal(readCheckpoint(storage,1,lessons[0]),0);
const broken={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}};
assert.equal(readUnlocked(broken,1,16),1);
assert.equal(readCheckpoint(broken,1,lessons[0]),0);
if(process.argv[2]){
 const {readFileSync}=await import('node:fs');
 const {timelineFromSource}=await import('../src/integral-score.mjs');
 const real=JSON.parse(readFileSync(process.argv[2],'utf8'));
 for(const hands of [1,2]){
  const projection=timelineFromSource(real,{hands});
  assert.equal(projection.bars.length,127);
  const journey=buildLessons(projection);
  assert.equal(journey.length,16);
  assert.equal(journey.at(-1).endStep,projection.steps.length);
  assert.equal(journey[9].endBar,64);
  assert(journey.every((chapter,i)=>chapter.endStep>0&&(i===0||chapter.endStep>journey[i-1].endStep)));
  console.log('SOURCE PASS',hands,'main(s),',projection.steps.length,'attaques réelles en 16 jours');
 }
}
console.log('PASS : leçons progressives, intégrale en fin de parcours, sauvegarde et mains indépendantes');
