import assert from 'node:assert/strict';
import { STORY_DAYS, expectedAt, measureAt, readUnlocked, saveUnlocked, storySvg } from '../src/story.mjs';
import { ScoreMatch } from '../src/score-match.mjs';
import { PianoPolyphonic } from '../src/polyphonic.mjs';

let tests=0;
function test(name, fn) { fn();tests++;console.log('PASS',name); }

test('30 distinct public-domain pedagogical themes, playable ranges',()=>{
  assert.equal(STORY_DAYS.length,30);
  assert.equal(new Set(STORY_DAYS.map(x=>x.id)).size,30);
  assert.equal(new Set(STORY_DAYS.map(x=>x.title)).size,30);
  for(const [i,d] of STORY_DAYS.entries()){
    assert.equal(d.day,i+1);
    assert(d.title.length>3&&d.origin.length>2);
    assert(d.right.length>=20&&d.right.length<=80);
    assert.equal(d.right.length,d.durations.length);
    assert.equal(d.chords.length,d.measureStarts.length);
    assert(d.chords.length>=6);
    assert(d.right.every(n=>Number.isInteger(n)&&n>=21&&n<=108));
    assert(d.chords.every(c=>c.length===3&&c.every(n=>Number.isInteger(n)&&n>=21&&n<=108)));
    for(let b=0;b<d.measureStarts.length;b++){
      const first=d.measureStarts[b],last=d.measureStarts[b+1]??d.right.length;
      assert(last>first);
      assert.equal(d.durations.slice(first,last).reduce((a,c)=>a+c,0),4,
        `Invalid 4/4 duration: ${d.id} measure ${b+1}`);
    }
  }
  assert(STORY_DAYS.reduce((sum,d)=>sum+d.right.length,0)>850);
});
test('Right hand one note; left-hand triad on each actual bar onset',()=>{
  for(const day of STORY_DAYS){
    for(let i=0;i<day.right.length;i++){
      const one=expectedAt(day,i,1);
      assert.deepEqual(one.notes,[day.right[i]]);
      const two=expectedAt(day,i,2);
      const m=measureAt(day,i);
      const onset=day.measureStarts[m]===i;
      assert.equal(two.left.length,onset?3:0);
      assert.deepEqual(two.notes,[...new Set([...two.left,day.right[i]])]);
      assert.equal(two.sustainLeft,!onset);
      assert.equal(two.duration,day.durations[i]);
    }
  }
});
test('Sharp and flat semitone piano keys correctly spelled on both staves',()=>{
  const assets={'treble.svg':'treble','bass.svg':'bass'};
  const sharp=storySvg({right:75,left:[46,50,53],duration:.5},2,assets);
  assert(sharp.html.includes('♯'));
  assert(sharp.html.includes('bass')&&sharp.html.includes('treble'));
  const high=storySvg({right:84,left:[],duration:2},1,assets);
  assert(high.html.includes('x1="184" x2="236"'));
  assert(high.html.includes('fill="#fff"'));
});
test('Independent progression, unlocking and 30th day boundary',()=>{
  const store=new Map();const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  assert.equal(readUnlocked(1,storage),1);assert.equal(readUnlocked(2,storage),1);
  assert.equal(saveUnlocked(1,1,storage),2);assert.equal(readUnlocked(1,storage),2);
  assert.equal(readUnlocked(2,storage),1);
  assert.equal(saveUnlocked(1,30,storage),30);
  assert.equal(readUnlocked(1,storage),30);
  assert.equal(readUnlocked(2,storage),1);
});
test('All notes must be present for an accord',()=>{
  const v=new ScoreMatch({stableMs:70});
  const target=[48,52,55,72];
  assert.equal(v.evaluate(target,[48,52,55].map(midi=>({midi,prob:.90})),0).kind,'waiting');
  assert.equal(v.evaluate(target,[48,52,55].map(midi=>({midi,prob:.90})),120).kind,'waiting');
  const all=target.map(midi=>({midi,prob:.9}));
  assert.equal(v.evaluate(target,all,130).kind,'waiting');
  assert.equal(v.evaluate(target,all,220).kind,'correct');
  assert.equal(v.evaluate(target,all,290).kind,'waiting');
});
test('Unexpected strong notes reject chord; weak noise tolerated',()=>{
  const target=[48,52,55,72];const full=target.map(midi=>({midi,prob:.95}));
  const a=new ScoreMatch({stableMs:70});
  assert.equal(a.evaluate(target,[...full,{midi:60,prob:.92}],0).kind,'waiting');
  assert.equal(a.evaluate(target,[...full,{midi:60,prob:.92}],100).kind,'wrong');
  const b=new ScoreMatch({stableMs:70});
  assert.equal(b.evaluate(target,[...full,{midi:60,prob:.5}],0).kind,'waiting');
  assert.equal(b.evaluate(target,[...full,{midi:60,prob:.5}],100).kind,'correct');
});
test('A held note does not auto-validate again after stage change',()=>{
  const v=new ScoreMatch({stableMs:65,releaseMs:95});
  v.reset(true);
  const one=[{midi:60,prob:.9}];
  v.evaluate([60],one,0);v.evaluate([60],one,200);
  v.evaluate([60],[],220);v.evaluate([60],[],340);
  v.evaluate([60],one,360);
  assert.equal(v.evaluate([60],one,440).kind,'correct');
  v.reset(true);
  assert.equal(v.evaluate([60],one,500).kind,'waiting');
});
test('Held left hand remains allowed while right hand advances',()=>{
  const v=new ScoreMatch({stableMs:75,releaseMs:85});
  const held=[48,52,55].map(midi=>({midi,prob:.97}));
  v.reset(true,[62]);
  v.evaluate([62],held,0,{allowedExtra:[48,52,55]});
  v.evaluate([62],held,95,{allowedExtra:[48,52,55]});
  assert.equal(v.evaluate([62],[...held,{midi:62,prob:.95}],110,{allowedExtra:[48,52,55]}).kind,'waiting');
  assert.equal(v.evaluate([62],[...held,{midi:62,prob:.95}],205,{allowedExtra:[48,52,55]}).kind,'correct');
});
test('Reversed timestamps reset validation tracker',()=>{
  const v=new ScoreMatch({stableMs:80});const notes=[{midi:60,prob:.95}];
  v.evaluate([60],notes,250);assert.equal(v.evaluate([60],notes,100).kind,'waiting');
});
test('Poly adapter uses a fake detector without calling the mic itself',()=>{
  let createCalled=0,stopCalled=0,onNotes;
  const factory=options=>{createCalled++;onNotes=options.onNotes;return {stats:{model:'piano',cpuLoad:.2},start:async()=>true,stop:()=>{stopCalled++;}}};
  let frame;const detector=new PianoPolyphonic(factory,x=>frame=x,()=>{});
  detector.start();assert.equal(createCalled,1);
  onNotes([{midi:60,prob:.91}],{});assert.equal(frame.notes[0].midi,60);
  detector.stop();assert.equal(stopCalled,1);
});
console.log(`OK : ${tests} groupes de tests`);
