import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performanceOrder,checkSource,timelineFromSource,releasePitches,allowedSustain} from '../src/integral-score.mjs';
function bar(number,notes,markers=[]){
 return {number:String(number),order:number,time:[3,8],keyFifths:0,length:1.5,
  notes:notes.map(([m,t,h=1,v='1',d=0.5,ties=[]])=>({midi:m,t,staff:h,voice:v,d,ties,grace:false})),rests:[],markers};
}
function mock(measures){return {schema:1,measureCount:measures.length,
 noteCount:measures.reduce((n,x)=>n+x.notes.length,0),sourceUrl:'test',license:'CC0',measures};}
const b=[
 bar(0,[[64,0]],[{repeat:'forward'}]),
 bar(1,[[63,0]]),
 bar(2,[[64,0]],[{repeat:'backward'},{ending:{number:'1',type:'start'}}]),
 bar(3,[[62,0]],[{ending:{number:'2',type:'start'}},{ending:{number:'2',type:'stop'}}]),
 bar(4,[[60,0]])];
const score=mock(b);
assert.deepEqual(performanceOrder(score),[0,1,2,0,1,3,4]);
const implicit=mock([
 bar(0,[[60,0]]),
 bar(1,[[62,0]],[{repeat:'backward'}]),
 bar(2,[[64,0]],[{repeat:'forward'}]),
 bar(3,[[65,0]],[{repeat:'backward'}])]);
assert.deepEqual(performanceOrder(implicit),[0,1,0,1,2,3,2,3]);
assert.equal(timelineFromSource(score).steps.length,7);
assert.equal(timelineFromSource(score).steps[5].pitches[0],62);
assert.deepEqual(releasePitches({pitches:[60,64]},{pitches:[64,67]}),[64]);
assert.throws(()=>performanceOrder(mock([bar(0,[],[{repeat:'forward'}])])),/sans fin/);
const chord=mock([bar(0,[[60,0,1],[64,0,1],[48,0,2],[62,0.5,1]])]);
assert.deepEqual(timelineFromSource(chord,{hands:2}).steps.map(s=>s.pitches),[[48,60,64],[62]]);
assert.deepEqual(timelineFromSource(chord,{hands:1}).steps.map(s=>s.pitches),[[60,64],[62]]);
const tie=mock([bar(0,[[60,0,1,'1',1,['stop']],[67,0.5,1]])]);
assert.deepEqual(timelineFromSource(tie).steps.map(s=>s.pitches),[[67]]);
assert.throws(()=>checkSource({...score,noteCount:999}),/manquantes/);
assert.throws(()=>timelineFromSource(score,{hands:3}),/Une ou deux mains/);

const sustainScore=mock([bar(0,[[60,0,1,'1',2],[64,.5,1]])]);
const sustainSteps=timelineFromSource(sustainScore).steps;
assert.deepEqual(allowedSustain({steps:sustainSteps,bars:timelineFromSource(sustainScore).bars},1),[60]);
assert.deepEqual(allowedSustain(timelineFromSource(sustainScore),0),[]);

if(process.argv[2]){
 const real=JSON.parse(readFileSync(process.argv[2],'utf8'));
 const count=checkSource(real);
 assert.equal(count.measures,106);
 assert.equal(count.notes,815);
 const order=performanceOrder(real);
 assert.equal(order.length,127);
 assert.deepEqual(order.slice(0,10),[0,1,2,3,4,5,6,7,8,0]);
 assert.deepEqual(order.slice(17,21),[9,10,11,12]);
 assert.equal(order.at(-1),105);
 for(const hands of [1,2]){
  const game=timelineFromSource(real,{hands});
  assert(game.steps.length>150);
  assert(game.steps.length<1500);
  assert(game.steps.every(s=>s.pitches.every(p=>p>=21&&p<=108)));
  assert.equal(game.bars.length,127);
  console.log('SOURCE PASS',hands,'main(s),',game.steps.length,'attaques');
 }
}
console.log('PASS : reprises, fins alternatives, accords, liaisons et intégrité des notes');

if(process.argv[3]){
 const mozart=JSON.parse(readFileSync(process.argv[3],'utf8'));
 const imported=checkSource(mozart);
 assert.equal(imported.measures,73);
 assert.equal(imported.notes,1279);
 const order=performanceOrder(mozart);
 assert.equal(order.length,146);
 assert.deepEqual(order.slice(0,3),[0,1,2]);
 assert.deepEqual(order.slice(28,31),[0,1,2]);
 assert.deepEqual(order.slice(56,59),[28,29,30]);
 assert.deepEqual(order.slice(101,104),[28,29,30]);
 assert.equal(order.at(-1),72);
 for(const hands of [1,2]){
  const game=timelineFromSource(mozart,{hands});
  assert.equal(game.bars.length,146);
  assert(game.steps.length>200);
  console.log('MOZART SOURCE PASS',hands,'main(s),',game.steps.length,'attaques');
 }
}
