import assert from 'node:assert/strict';
import { STORY_DAYS } from '../src/story.mjs';
import { renderContinuousScore, followOffset } from '../src/score-view.mjs';
const assets={'treble.svg':'data:image/svg+xml;base64,dHJlYmxl','bass.svg':'data:image/svg+xml;base64,YmFzcw=='};
let groups=0;
function test(name, fn) {fn();groups++;console.log('PASS:',name);}
test('all 32 melody events and 8 measures are rendered, one hand',()=>{
 for(const day of STORY_DAYS) {
  const s=renderContinuousScore(day,1,assets);
  assert.equal(s.stepXs.length,day.right.length);
  assert.equal((s.html.match(/data-score-step="/g)||[]).length,day.right.length);
  assert.equal((s.html.match(/class="score-measure-num"/g)||[]).length,8);
  assert.equal((s.html.match(/class="score-notehead"/g)||[]).length,day.right.length);
  assert(!s.html.includes('MAIN GAUCHE'));
  assert(s.html.includes('MAIN DROITE'));
  assert.equal(s.viewBox.split(' ')[2],String(s.width));
 }
});
test('two hands have the right notes and 8 held left chords',()=>{
 for(const day of STORY_DAYS) {
  const s=renderContinuousScore(day,2,assets);
  assert.equal((s.html.match(/class="score-whole"/g)||[]).length,day.chords.reduce((n, c)=>n+c.length,0));
  assert.equal((s.html.match(/class="score-notehead"/g)||[]).length,day.right.length);
  assert(s.html.includes('MAIN GAUCHE'));
  assert(s.height > renderContinuousScore(day,1,assets).height);
 }
});
test('staves, clefs, barlines and ledger lines',()=>{
 const s=renderContinuousScore(STORY_DAYS[0],2,assets);
 assert.equal((s.html.match(/class="score-staff-line"/g)||[]).length,10);
 assert.equal((s.html.match(/class="score-time"/g)||[]).length,4);
 assert.equal((s.html.match(/class="score-bar"/g)||[]).length,14);
 assert(s.html.includes('score-ledger')); // C4 below treble staff
 assert(s.html.includes('href="data:image/svg+xml;base64,dHJlYmxl"'));
});
test('viewBox includes high and low notes without clipping',()=>{
 const day={right:[48,84,60,67], chords:[[36,40,43]]};
 for(const hands of [1,2]) {
  const s=renderContinuousScore(day,hands,assets);
  const [,y,,height]=s.viewBox.split(' ').map(Number);
  // C3 treble step -9 = y268, C6 treble step 12 = y58.
  assert(y<58 && y+height>268,`Clipping in ${hands} hands: ${s.viewBox}`);
 }
});
test('follow offset centers note and clamps near both edges',()=>{
 const s=renderContinuousScore(STORY_DAYS[0],2,assets);
 assert.equal(followOffset(s.stepXs,0,500,s.width),0);
 const middle=followOffset(s.stepXs,15,500,s.width);
 assert(middle>0 && middle<s.width-500);
 assert.equal(followOffset(s.stepXs,999,500,s.width),s.width-500);
 assert.equal(followOffset(s.stepXs,0,9999,s.width),0);
});
test('invalid inputs rejected',()=>{
 assert.throws(()=>renderContinuousScore({right:[]},1,assets),RangeError);
 assert.throws(()=>renderContinuousScore(STORY_DAYS[0],3,assets),RangeError);
 assert.throws(()=>renderContinuousScore({right:[60,62,64,65],chords:[]},2,assets),RangeError);
 assert.throws(()=>renderContinuousScore({right:[61]},1,assets),RangeError);
});
console.log(`OK : ${groups} groupes tests de partition`);
