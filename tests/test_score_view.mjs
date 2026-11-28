import assert from 'node:assert/strict';
import { STORY_DAYS } from '../src/story.mjs';
import { renderContinuousScore, followOffset } from '../src/score-view.mjs';
const assets={'treble.svg':'data:image/svg+xml;base64,dHJlYmxl','bass.svg':'data:image/svg+xml;base64,YmFzcw=='};
let groups=0;
function test(name,fn){fn();groups++;console.log('PASS',name);}
test('all 30 excerpts and note events render correctly',()=>{
 for(const day of STORY_DAYS){
  for(const hands of [1,2]){
   const s=renderContinuousScore(day,hands,assets);
   assert.equal(s.stepXs.length,day.right.length);
   assert.equal((s.html.match(/data-score-step="/g)||[]).length,day.right.length);
   assert.equal((s.html.match(/class="score-measure-num"/g)||[]).length,day.chords.length);
   assert.equal((s.html.match(/class="score-notehead /g)||[]).length,day.right.length);
   assert.equal((s.html.match(/class="score-staff-line"/g)||[]).length,hands===1?5:10);
   assert.equal((s.html.match(/class="score-time"/g)||[]).length,hands===1?2:4);
   assert.equal((s.html.match(/class="score-bar /g)||[]).length,hands===1?1:2);
   assert.equal((s.html.match(/class="score-bar"/g)||[]).length,(day.chords.length-1)*(hands===1?1:2));
   assert.equal((s.html.match(/class="score-whole"/g)||[]).length,hands===2?day.chords.length*3:0);
   assert.equal(s.viewBox.split(' ')[2],String(s.width));
  }
 }
});
test('note symbol values: full, half, quarter and eighth',()=>{
 const s=renderContinuousScore(STORY_DAYS[0],1,assets);
 assert(s.html.includes('score-filled'));
 assert(s.html.includes('score-hollow'));
 assert(s.html.includes('score-flag'));
});
test('chromatic accidentals and extended piano register',()=>{
 const s=renderContinuousScore(STORY_DAYS.find(d=>d.id==='fuer-elise'),2,assets);
 assert(s.html.includes('score-accidental'));
 const day={right:[48,84,61,67],durations:[1,1,1,1],measureStarts:[0],chords:[[36,40,43]]};
 for(const hands of [1,2]){
  const o=renderContinuousScore(day,hands,assets);
  const [,y,,height]=o.viewBox.split(' ').map(Number);
  assert(y<58&&y+height>268,`Clipping in ${hands} hands: ${o.viewBox}`);
 }
});
test('follow offset centers note and clamps near both edges',()=>{
 const s=renderContinuousScore(STORY_DAYS[0],2,assets);
 assert.equal(followOffset(s.stepXs,0,500,s.width),0);
 const middle=followOffset(s.stepXs,12,500,s.width);
 assert(middle>0&&middle<s.width-500);
 assert.equal(followOffset(s.stepXs,999,500,s.width),s.width-500);
 assert.equal(followOffset(s.stepXs,0,9999,s.width),0);
});
test('invalid inputs rejected',()=>{
 assert.throws(()=>renderContinuousScore({right:[]},1,assets),RangeError);
 assert.throws(()=>renderContinuousScore(STORY_DAYS[0],3,assets),RangeError);
 assert.throws(()=>renderContinuousScore({right:[60,62,64,65],measureStarts:[0],chords:[]},2,assets),RangeError);
 assert.throws(()=>renderContinuousScore({right:[NaN],measureStarts:[0]},1,assets),RangeError);
});
console.log(`OK : ${groups} groupes tests de partition`);
