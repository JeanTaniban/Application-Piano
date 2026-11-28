// Tests de non-régression des lignes supplémentaires et des hauteurs extrêmes.
// Exécuter depuis la racine : node tests/test_ledger_lines.js
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const music = html.slice(html.indexOf('const NAMES_FR ='), html.indexOf('/** Lightweight YIN'));
const staff = html.slice(html.indexOf('function renderStaff(note) {'), html.indexOf('\nfunction renderQuestion() {'));
const detector = html.slice(html.indexOf('function detectPitch('), html.indexOf('\nclass SoundEngine'));
assert(music.startsWith('const NAMES_FR'));
assert(staff.startsWith('function renderStaff'));
assert(detector.startsWith('function detectPitch'));
const svg = { attributes: {}, innerHTML: '', setAttribute(k,v) { this.attributes[k] = v; }};
const context = { Float32Array, Math, window: {__notaAssets: {'treble.svg':'data:t', 'bass.svg':'data:b'}}, E: () => svg };
vm.createContext(context);
vm.runInContext(music + '\n' + detector + '\n' + staff + '\nthis.exports={noteAtStep, makeQuestion, LEVELS, detectPitch, renderStaff};', context);
const {noteAtStep, makeQuestion, LEVELS, detectPitch, renderStaff} = context.exports;
assert.equal(LEVELS.advanced.min, -12);
assert.equal(LEVELS.advanced.max, 20);
for (const clef of ['bass','treble']) {
  for (const step of [-12,-11,-5,-2,0,8,10,13,20]) {
    renderStaff(noteAtStep(clef,step));
    const [x0, minY, width, height] = svg.attributes.viewBox.split(' ').map(Number);
    const y = 166 - step * 10;
    assert(y > minY && y < minY + height, `Note coupée : ${clef}/${step}`);
    const count = (svg.innerHTML.match(/x1="196" x2="258"/g) || []).length;
    const expected = step <= -2 ? Math.floor(-step / 2) : step >= 10 ? Math.floor((step - 8)/2) : 0;
    assert.equal(count, expected, `Lignes supplémentaires incorrectes : ${clef}/${step}`);
  }
  for(let i=0;i<1000;i++) {
    const n=makeQuestion({clef,level:'advanced',accidentals:false});
    assert(n.step>=-12 && n.step<=20 && n.midi>=24 && n.midi<=96);
  }
}
for(const hz of [32.703,55,110,440,1046.5,1760,2093]) {
  const rate=48000, buffer=new Float32Array(8192);
  for(let i=0;i<buffer.length;i++) buffer[i]=0.2*Math.sin(2*Math.PI*hz*i/rate);
  const detection=detectPitch(buffer,rate);
  const error=Math.abs(1200*Math.log2(detection.frequency/hz));
  assert(error<35, `Erreur micro simulé pour ${hz} Hz : ${error} cents`);
}
console.log('OK : lignes supplémentaires (18 cas), génération (2000 notes), hauteur (7 fréquences).');
