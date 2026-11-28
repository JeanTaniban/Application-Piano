import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'index.html'), 'utf8');
for (const id of ['earReferenceToggle', 'earReferenceControl', 'earReferenceStatus', 'referenceToggle']) {
  assert.match(html, new RegExp(`id="${id}"`), `Control missing: ${id}`);
}
assert.match(html, /state\.settings\.referenceLa\s*=\s*enabled/);
assert.match(html, /saveSettings\(\)/);
assert.match(html, /E\('earReferenceControl'\)\.classList\.toggle\('hidden', !ear\)/);

const fn = html.match(/function syncEarReferenceUI\(\) \{[\s\S]*?\n\}/)?.[0];
const binding = html.match(/E\('earReferenceToggle'\)\.addEventListener\('change', event => \{[\s\S]*?\n\}\);/)?.[0];
assert(fn && binding, 'Toggle logic could not be found');
const fields = Object.fromEntries(['earReferenceToggle','referenceToggle','earReferenceStatus','modeLabel','secretHint'].map(id=>[id, {checked: false,textContent:''}]));
let onChange, saved=0, played=0, silenced=0, cleared=0;
const state = {settings:{referenceLa:true},mode:'ear',question:{midi:60},audioTimer:123,answered:6,pending:false,completed:false};
const context = {state, E:(id)=>fields[id], saveSettings:()=>{saved++},sound:{silence:()=>{silenced++}},playTarget:async()=>{played++},clearTimeout:()=>{cleared++}};
context.E = id => id==='earReferenceToggle'?{...fields[id],addEventListener:(type,fn)=>{onChange=fn}}:fields[id];
vm.createContext(context);
vm.runInContext(fn+'\n'+binding,context);
assert.equal(typeof onChange,'function');
onChange({target:{checked:false}});
assert.equal(state.settings.referenceLa,false);
assert.equal(fields.referenceToggle.checked,false);
assert.match(fields.earReferenceStatus.textContent,/Désactivé/);
assert.match(fields.secretHint.textContent,/Écoute attentivement/);
assert.equal(played,1);assert.equal(silenced,1);assert.equal(cleared,1);
assert.equal(state.answered,6);assert.equal(saved,1);
onChange({target:{checked:true}});
assert.equal(state.settings.referenceLa,true);
assert.equal(fields.referenceToggle.checked,true);
assert.match(fields.secretHint.textContent,/La 440 Hz/);
assert.equal(played,2);assert.equal(saved,2);
state.pending=true;
onChange({target:{checked:false}});
assert.equal(played,2, 'Never replay during completed note feedback');
state.mode='reading';state.pending=false;
onChange({target:{checked:true}});
assert.equal(played,2,'Never play in reading mode');
console.log('PASS : reference La toggle, persistence call, settings sync, mode isolation, no score reset');
