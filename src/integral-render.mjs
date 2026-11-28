/** Compact paginated rendering of a source-backed piano score.
 * Shows every *written* pitch, including actual two-hand chords, accidental,
 * rest and time-signature data. It is an educational display, NOT a facsimile.
 * No PDF engraving is reproduced.
 */
const LETTERS='CDEFGAB';
const BASE={1:30,2:18};
const STAFF_BOTTOM={1:180,2:375};
const pitchY=n=>STAFF_BOTTOM[n.staff]-
 ((n.octave*7+LETTERS.indexOf(n.letter))-BASE[n.staff])*10;
const escapeText=value=>String(value).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const ledger=(step,x,bottom)=>{
 let out='';
 if(step<=-2)for(let k=-2;k>=step;k-=2)
   out+='<line class="ledger" x1="'+(x-22)+'" x2="'+(x+22)+'" y1="'+(bottom-k*10)+'" y2="'+(bottom-k*10)+'"/>';
 if(step>=10)for(let k=10;k<=step;k+=2)
   out+='<line class="ledger" x1="'+(x-22)+'" x2="'+(x+22)+'" y1="'+(bottom-k*10)+'" y2="'+(bottom-k*10)+'"/>';
 return out;
};
export function pagesCount(game,perPage=6){
 if(!Number.isInteger(perPage)||perPage<1||!game?.bars?.length)throw new RangeError('Partition absente');
 return Math.ceil(game.bars.length/perPage);
}
export function pageForStep(game,index,perPage=6){
 if(!Number.isInteger(index)||index<0||index>=game.steps.length)throw new RangeError('Étape absente');
 return Math.floor(game.steps[index].playIndex/perPage);
}
export function renderPage(game,{page=0,perPage=6,current=0}={}) {
 if(!game?.source||!Array.isArray(game.bars))throw new RangeError('Partition invalide');
 const max=pagesCount(game,perPage);
 if(!Number.isInteger(page)||page<0||page>=max)throw new RangeError('Page introuvable');
 const subset=game.bars.slice(page*perPage,(page+1)*perPage);
 const active=game.steps[current]||null;
 let x=22,body='',minY=-12,maxY=game.hands===2?430:235;
 const focusX={};
 for(const bar of subset){
  const source=game.source.measures[bar.sourceIndex];
  const visible=source.notes.filter(n=>game.hands===2||n.staff===1);
  const onsets=[...new Set(visible.map(n=>Math.round(n.t*1e5)))];
  const width=Math.min(750,Math.max(240,175+onsets.length*30));
  const barTime=Number(source.length)||1;
  const pos=t=>x+56+Math.max(0,Math.min(1,t/barTime))*(width-83);
  let group='';
  for(const staff of (game.hands===2?[1,2]:[1])){
   const bottom=STAFF_BOTTOM[staff];
   for(let line=0;line<5;line++){
    const y=bottom-line*20;
    group+='<line class="staff-line" x1="'+x+'" x2="'+(x+width)+'" y1="'+y+'" y2="'+y+'"/>';
   }
   if(bar.playIndex===page*perPage){
    const symbol=staff===1?'𝄞':'𝄢';
    group+='<text class="clef" x="'+(x+3)+'" y="'+(bottom-13)+'">'+symbol+'</text>';
   }
  }
  group+='<text class="bar-number" x="'+(x+5)+'" y="21">'+escapeText(bar.number)+'</text>';
  const ending=(source.markers||[]).find(m=>m.ending?.type==='start');
  if(ending)group+='<text class="ending" x="'+(x+45)+'" y="35">'+escapeText(ending.ending.number)+'.</text>';
  if((source.markers||[]).some(m=>m.octaveShift))
   group+='<text class="octave-label" x="'+(x+width-63)+'" y="36">8va/8vb</text>';
  const meter=source.meter||[4,4];
  group+='<text class="meter" x="'+(x+34)+'" y="52">'+meter[0]+'/'+meter[1]+'</text>';
  for(const n of visible) {
    const bottom=STAFF_BOTTOM[n.staff];
    const step=n.octave*7+LETTERS.indexOf(n.letter)-BASE[n.staff];
    const y=pitchY(n), nx=pos(n.t);
    minY=Math.min(minY,y-73);maxY=Math.max(maxY,y+70);
    const isActive=!!active&&active.playIndex===bar.playIndex &&
       Math.abs(active.at-n.t)<0.00001 && active.notes.some(a=>a.midi===n.midi&&a.staff===n.staff);
    focusX[bar.playIndex+':'+n.t]=nx;
    group+=ledger(step,nx,bottom);
    if(n.accidental){
      const accident={'sharp':'♯','flat':'♭','natural':'♮','double-sharp':'𝄪','double-flat':'𝄫'}[n.accidental]||n.accidental;
      group+='<text class="accidental" x="'+(nx-28)+'" y="'+(y+8)+'">'+escapeText(accident)+'</text>';
    }
    const empty=n.type==='whole'||n.type==='half';
    const color=isActive?'#d47732':'#193d42';
    const stemDown=step>=5,stemX=stemDown?nx-10:nx+10;
    if(n.type!=='whole'){
      group+='<line class="stem" x1="'+stemX+'" x2="'+stemX+'" y1="'+y+'" y2="'+(y+(stemDown?49:-49))+'"/>';
      if(['eighth','16th','32nd','64th'].includes(n.type))
        group+='<path class="flag" d="M '+stemX+' '+(y+(stemDown?49:-49))+' q 20 10 16 28"/>';
    }
    group+='<ellipse class="notehead'+(isActive?' active':'')+'" data-source-note="'+bar.playIndex+'" cx="'+nx+'" cy="'+y+'" rx="'+(n.type==='whole'?13:11)+'" ry="7.5" transform="rotate(-20 '+nx+' '+y+')" fill="'+(empty?'#fff':color)+'" stroke="'+color+'" stroke-width="2.4"/>';
    if(n.dots)group+='<circle class="dot" cx="'+(nx+17)+'" cy="'+(y-2)+'" r="2.5"/>';
    if(n.grace)group+='<text class="grace-label" x="'+(nx-7)+'" y="'+(y-30)+'">gr.</text>';
   }
   // Rests and multiple voices remain visible, even though only pitches are
   // evaluated. Silence never becomes an invented piano attack.
   for(const rest of source.rests||[]){
     if(game.hands===1&&rest.staff!==1)continue;
     const y=STAFF_BOTTOM[rest.staff]-35;
     group+='<text class="rest" x="'+pos(rest.t)+'" y="'+y+'">𝄽</text>';
   }
   group+='<line class="barline" x1="'+(x+width)+'" x2="'+(x+width)+'" y1="'+(STAFF_BOTTOM[1]-80)+'" y2="'+(game.hands===2?STAFF_BOTTOM[2]:STAFF_BOTTOM[1])+'"/>';
   if((source.markers||[]).some(m=>m.repeat==='backward'))
     group+='<text class="repeat" x="'+(x+width-15)+'" y="58">:||</text>';
   body+=group;
   x+=width+18;
 }
 const width=Math.ceil(x+20);
 const viewBox='0 '+Math.floor(minY)+' '+width+' '+Math.ceil(maxY-minY);
 const currentX=active&&active.playIndex>=page*perPage&&active.playIndex<(page+1)*perPage
   ?(focusX[active.playIndex+':'+active.at]??0):null;
 return {svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+viewBox+'" width="'+width+'" role="img" aria-label="Partition musicale pédagogique">'+body+'</svg>',
         width,viewBox,currentX,barCount:subset.length,pageCount:max};
}
