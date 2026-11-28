import assert from 'node:assert/strict';
import {FUR_ELISE_LESSON_ENDS,MOZART_K545_LESSON_ENDS,buildLessons} from '../src/integral-chapters.mjs';
import {readFileSync} from 'node:fs';
import {timelineFromSource} from '../src/integral-score.mjs';
assert.equal(MOZART_K545_LESSON_ENDS.length,16);
assert.equal(MOZART_K545_LESSON_ENDS[9],64);
assert.equal(MOZART_K545_LESSON_ENDS.at(-1),146);
if(process.argv[2]){
 const mozart=JSON.parse(readFileSync(process.argv[2],'utf8'));
 for(const hands of [1,2]){
  const game=timelineFromSource(mozart,{hands});
  const lessons=buildLessons(game,MOZART_K545_LESSON_ENDS);
  assert.equal(lessons.length,16);
  assert.equal(lessons.at(-1).endStep,game.steps.length);
  assert.equal(lessons[9].endBar,64);
  assert(lessons.every((c,i)=>i===0||c.endStep>lessons[i-1].endStep));
  console.log('MOZART 16 JOURS',hands,'main(s),',game.steps.length,'attaques');
 }
}
console.log('PASS : parcours progressif de Mozart');
