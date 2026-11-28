/** PitchPlease v3 adapter. The model files must be installed locally under
 * vendor/pitchplease using scripts/install-pitchplease.py. No CDN fallback.
 * Starting requires a direct user gesture; we avoid fake success on errors.
 */
export class PianoPolyphonic {
  constructor(create, onFrame, onError) {
    this.create=create;
    this.onFrame=onFrame;
    this.onError=onError;
    this.detector=null;
    this.running=false;
    this.generation=0;
  }
  async start() {
    const generation=++this.generation;
    // create() and detector.start() run without an await in between the click.
    const detector=this.create({model:'piano',
      onNotes:(notes, frame)=>{
        if(this.detector!==detector || generation!==this.generation) return;
        this.onFrame({notes:notes.map(({midi,prob})=>({midi,prob})), time:performance.now(),
          model:detector.stats?.model || 'piano', cpuLoad:detector.stats?.cpuLoad ?? null,
          latencyMs:Number.isFinite(frame?.emitTime)&&Number.isFinite(frame?.time) ? Math.max(0,(frame.emitTime-frame.time)*1000):null});
      },
      onError:err=>{ if(generation===this.generation) this.onError(err); },
    });
    this.detector=detector;
    const started=await detector.start();
    if(generation!==this.generation) { detector.stop(); return false; }
    this.running=!!started;
    return this.running;
  }
  stop() { this.generation++; this.detector?.stop(); this.detector=null; this.running=false; }
  get stats() {return this.detector?.stats||null;}
}
