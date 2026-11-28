import assert from 'node:assert/strict';
import { STORY_DAYS, expectedAt, readUnlocked, saveUnlocked, storySvg } from '../src/story.mjs';
import { ScoreMatch } from '../src/score-match.mjs';
import { PianoPolyphonic } from '../src/polyphonic.mjs';

let tests=0;
function test(name, fn) { fn();tests++;console.log('PASS',name); }

test('Four public domain day definitions with independent score',()=>{
  assert.equal(STORY_DAYS.length,4);
  for(const [i, day] of STORY_DAYS.entries()) {
    assert.equal(day.day,i+1);
    assert.equal(day.right.length,32);
    assert.equal(day.chords.length,8);
    for(const midi of [...day.right, ...day.chords.flat()]) assert(Number.isInteger(midi)&&midi>=21&&midi<=108);
  }
});
test('Right hand one note, left hand triad on beat 1 of each phrase',()=>{
  for(const day of STORY_DAYS) {
    for(let i=0;i<day.right.length;i++) {
      const one=expectedAt(day,i,1);
      assert.deepEqual(one.notes,[day.right[i]]);
      const two=expectedAt(day,i,2);
      assert.equal(two.left.length,i%4===0?3:0);
      assert.deepEqual(two.notes,[...new Set([...two.left, day.right[i]])]);
    }
  }
});
test('Score rendering includes both clefs and ledger lines',()=>{
  const assets={'treble.svg':'treble', 'bass.svg':'bass'};
  const low=storySvg({right:60,left:[48,52,55]},2,assets);
  assert(low.html.includes('bass')&&low.html.includes('treble'));
  assert(low.html.includes('x1="184" x2="236"'));
  assert(low.html.includes('ellipse'));
  assert(Number(low.viewBox.split(' ')[3])>250);
  const single=storySvg({right:84,left:[]},1,assets);
  assert(!single.html.includes('bass'));
  assert(single.html.includes('x1="184" x2="236"'));
});
test('Progression stored per world, day selection locked',()=>{
  const store=new Map();const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  assert.equal(readUnlocked(1,storage),1);assert.equal(readUnlocked(2,storage),1);
  assert.equal(saveUnlocked(1,1,storage),2);assert.equal(readUnlocked(1,storage),2);
  assert.equal(readUnlocked(2,storage),1);
  assert.equal(saveUnlocked(1,1,storage),2);assert.equal(saveUnlocked(1,4,storage),4);
});
test('All notes must be present for an accord',()=>{
  const v=new ScoreMatch({stableMs:70});
  const target=[48,52,55,72];
  assert.equal(v.evaluate(target,[48,52,55].map(midi=>({midi,prob:.90})),0).kind,'waiting');
  assert.equal(v.evaluate(target,[48,52,55].map(midi=>({midi,prob:.90})),120).kind,'waiting');
  const all=target.map(midi=>({midi,prob:.9}));
  assert.equal(v.evaluate(target,all,130).kind,'waiting');
  assert.equal(v.evaluate(target,all,220).kind,'correct');
  assert.equal(v.evaluate(target,all,290).kind,'waiting'); // No repeated validation
});
test('Unexpected strong notes reject chord; weak noise tolerated',()=>{
  const target=[48,52,55,72];
  const full=target.map(midi=>({midi,prob:.95}));
  const a=new ScoreMatch({stableMs:70});
  assert.equal(a.evaluate(target,[...full,{midi:60,prob:.92}],0).kind,'waiting');
  assert.equal(a.evaluate(target,[...full,{midi:60,prob:.92}],100).kind,'wrong');
  const b=new ScoreMatch({stableMs:70});
  assert.equal(b.evaluate(target,[...full,{midi:60,prob:.5}],0).kind,'waiting');
  assert.equal(b.evaluate(target,[...full,{midi:60,prob:.5}],100).kind,'correct');
});
test('No auto-advance on a held note after stage change',()=>{
  const v=new ScoreMatch({stableMs:65,releaseMs:95});
  v.reset(true);
  const one=[{midi:60,prob:.9}];
  assert.equal(v.evaluate([60],one,0).kind,'waiting');
  assert.equal(v.evaluate([60],one,200).kind,'waiting');
  assert.equal(v.evaluate([60],[],220).kind,'waiting');
  assert.equal(v.evaluate([60],[],340).kind,'waiting');
  assert.equal(v.evaluate([60],one,360).kind,'waiting');
  assert.equal(v.evaluate([60],one,440).kind,'correct');
  v.reset(true);
  assert.equal(v.evaluate([60],one,500).kind,'waiting');
});
test('Held left-hand triad does not block the next right-hand note',()=>{
  const v=new ScoreMatch({stableMs:75, releaseMs:85});
  const held=[48,52,55].map(midi=>({midi,prob:.97}));
  v.reset(true,[62]);
  v.evaluate([62],held,0,{allowedExtra:[48,52,55]});
  v.evaluate([62],held,95,{allowedExtra:[48,52,55]});
  assert.equal(v.evaluate([62],[...held,{midi:62,prob:.95}],110,{allowedExtra:[48,52,55]}).kind,'waiting');
  assert.equal(v.evaluate([62],[...held,{midi:62,prob:.95}],205,{allowedExtra:[48,52,55]}).kind,'correct');
});
test('Frames reversed in time reset tracker',()=>{
  const v=new ScoreMatch({stableMs:80});
  const notes=[{midi:60,prob:.95}];
  v.evaluate([60],notes,250);
  assert.equal(v.evaluate([60],notes,100).kind,'waiting');
});
test('Module poly adapter can use a fake detector and does not request mic itself',()=>{
  let createCalled=0, stopCalled=0, onNotes;
  const modelCreate=options=>{createCalled++;onNotes=options.onNotes;return {stats:{model:'piano',cpuLoad:0.2},start:async()=>true,stop:()=>{stopCalled++;}};};
  let frame;
  const detector=new PianoPolyphonic(modelCreate,x=>frame=x,()=>{});
  const future=detector.start();
  assert.equal(createCalled,1); // start() invoked synchronously, user gesture survives
  onNotes([{midi:60,prob:.91}],{});
  assert.equal(frame.notes[0].midi,60);assert.equal(frame.model,'piano');
  detector.stop();assert.equal(stopCalled,1);
  return future;
});
console.log(`OK : ${tests} groupes de tests`);
