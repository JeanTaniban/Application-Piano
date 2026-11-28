/** Strict note-set gate for a score-informed, 88-key polyphonic estimator.
 * The score NEVER raises confidence in expected notes; only the detector can
 * establish their presence. We reject strong unexpected notes. All pitches
 * must match exactly, including octave. A new onset/release is required for
 * repeated notes; sustained notes cannot repeatedly solve the same step.
 */
export class ScoreMatch {
  constructor({ onThreshold=0.58, offThreshold=0.43, extraThreshold=0.78, stableMs=75, releaseMs=95 }={}) {
    Object.assign(this,{onThreshold,offThreshold,extraThreshold,stableMs,releaseMs});
    this.reset();
  }
  reset(requireRelease=false, releasePitches=[]) {
    this.lastKey=''; this.candidateStart=0; this.armed=!requireRelease;
    this.requireRelease=requireRelease;this.releasePitches=releasePitches.slice();
    this.silenceStart=null; this.lastFrameAt=-Infinity;
  }
  evaluate(target, notes, now, options={}) {
    if(!Array.isArray(target)||!Array.isArray(notes)||!Number.isFinite(now)) return {kind:'waiting', observed:[]};
    if(now < this.lastFrameAt) this.reset();
    this.lastFrameAt=now;
    const observed=notes.filter(n=>Number.isInteger(n.midi)&&Number.isFinite(n.prob)&&n.prob>=this.offThreshold);
    const active=observed.filter(n=>n.prob>=this.onThreshold);
    const realNotes=active.map(n=>n.midi);
    const targetSet=new Set([...target,...(options.allowedExtra||[])]);
    const unexpected=active.filter(n=>!targetSet.has(n.midi)&&n.prob>=this.extraThreshold);
    const complete=target.every(n=>active.some(x=>x.midi===n));
    const key=active.map(n=>n.midi).sort((a,b)=>a-b).join(',');
    // Between story steps, wait for the NEXT melody note to be absent briefly.
    // Bass chord sustain is permitted; it must not block a new right-hand onset.
    if(this.requireRelease) {
      const relevant=observed.some(n=>this.releasePitches.length===0 || this.releasePitches.includes(n.midi));
      if(relevant) this.silenceStart=null;
      else if(this.silenceStart===null) this.silenceStart=now;
      if(this.silenceStart!==null && now-this.silenceStart>=this.releaseMs) {
        this.requireRelease=false;this.armed=true;this.lastKey='';this.candidateStart=now;
      } else return {kind:'waiting', observed:realNotes};
    }
    if(!active.length) { this.lastKey=''; this.candidateStart=0; this.armed=true; return {kind:'waiting',observed:[]}; }
    this.silenceStart=null;
    if(key!==this.lastKey) { this.armed=true; this.candidateStart=now; this.lastKey=key; }
    if(!this.armed || now-this.candidateStart<this.stableMs) return {kind:'waiting',observed:realNotes};
    this.armed=false;
    if(complete && !unexpected.length) return {kind:'correct',observed:realNotes};
    // Don't penalize partial chords too early; they can roll in over 150 ms.
    if(complete || now-this.candidateStart>=170) return {kind:'wrong',observed:realNotes};
    this.armed=true;
    return {kind:'waiting',observed:realNotes};
  }
}
