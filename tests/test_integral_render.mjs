import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {timelineFromSource} from '../src/integral-score.mjs';
import {renderPage,pagesCount,pageForStep} from '../src/integral-render.mjs';
const m=(num,notes)=>({number:String(num),order:num,meter:[3,8],keyFifths:0,length:1.5,notes,rests:[],markers:[]});
const n=(midi,letter,octave,staff,t)=>({midi,letter,octave,staff,t,d:0.5,voice:'1',type:'eighth',dots:0,grace:false,ties:[],accidental:null});
const measures=[m(0,[n(64,'E',4,1,0),n(48,'C',3,2,0),n(66,'F',4,1,0.5)]),
                m(1,[n(67,'G',4,1,0),n(50,'D',3,2,0.5)])];
const data={schema:1,measureCount:2,noteCount:5,sourceUrl:'test',license:'CC0',measures};
const game=timelineFromSource(data,{hands:2}),one=timelineFromSource(data,{hands:1});
assert.equal(pagesCount(game,1),2);
assert.equal(pageForStep(game,0,1),0);
assert.equal(pageForStep(game,2,1),1);
const view=renderPage(game,{page:0,perPage:1,current:0});
assert.equal((view.svg.match(/data-source-note=/g)||[]).length,3);
assert.equal((view.svg.match(/class="staff-line"/g)||[]).length,10);
assert(view.svg.includes('notehead active'));
assert(renderPage(one,{page:0,perPage:1}).svg.includes('data-source-note'));
assert.equal((renderPage(one,{page:0,perPage:1}).svg.match(/data-source-note=/g)||[]).length,2);
assert.throws(()=>renderPage(game,{page:9}),/introuvable/);
if(process.argv[2]){
 const real=JSON.parse(readFileSync(process.argv[2],'utf8'));
 for(const hands of [1,2]){
  const projection=timelineFromSource(real,{hands});
  const count=pagesCount(projection);
  let noteCount=0;
  for(let page=0;page<count;page++){
   const drawn=renderPage(projection,{page});
   assert(drawn.svg.length>100);
   assert(drawn.width<5000);
   assert(drawn.barCount>=1&&drawn.barCount<=6);
   noteCount+=(drawn.svg.match(/data-source-note=/g)||[]).length;
  }
  const expected=projection.order.reduce((s,sourceIndex)=>s+real.measures[sourceIndex].notes.filter(n=>hands===2||n.staff===1).length,0);
  assert.equal(noteCount,expected);
  console.log('FULL RENDER',hands,'main(s),',count,'pages,',noteCount,'notes de la source');
 }
}
console.log('PASS : gravure pédagogique sans perte des événements source');

if(process.argv[3]){
 const mozart=JSON.parse(readFileSync(process.argv[3],'utf8'));
 for(const hands of [1,2]){
  const projection=timelineFromSource(mozart,{hands});
  let drawn=0;
  for(let page=0;page<pagesCount(projection);page++){
   const view=renderPage(projection,{page});
   assert(view.svg.length>100);
   drawn+=(view.svg.match(/data-source-note=/g)||[]).length;
  }
  const expected=projection.order.reduce((s,sourceIndex)=>s+mozart.measures[sourceIndex].notes.filter(n=>hands===2||n.staff===1).length,0);
  assert.equal(drawn,expected);
  console.log('MOZART RENDER PASS',hands,'main(s),',drawn,'notes');
 }
}
