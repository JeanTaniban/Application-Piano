"""Chromium smoke: inline local ES modules to bypass sandbox network restriction.
Does not validate HTTP module import, which the Python server tests independently.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
for imp,name in [
 ("import { STORY_DAYS, expectedAt, readUnlocked, saveUnlocked, storySvg } from './src/story.mjs';",'story.mjs'),
 ("import { renderContinuousScore, followOffset } from './src/score-view.mjs';",'score-view.mjs'),
 ("import { ScoreMatch } from './src/score-match.mjs';",'score-match.mjs'),
 ("import { PianoPolyphonic } from './src/polyphonic.mjs';",'polyphonic.mjs')]:
    module=(root/'src'/name).read_text(encoding='utf-8')
    if name=='story.mjs':
        catalog=(root/'src'/'story-catalog.mjs').read_text(encoding='utf-8').replace('export const CATALOG =','const CATALOG =')
        module=module.replace("import { CATALOG } from './story-catalog.mjs';",catalog)
    module=module.replace('export const ','const ').replace('export function ','function ').replace('export class ','class ')
    assert imp in html
    html=html.replace(imp,imp.split(' from ')[0].replace('import ', 'const ') + ' = (() => {\n'+module+'\nreturn {' + ','.join(imp.split('{')[1].split('}')[0].replace(' ','').split(',')) + '};\n})();')
html=html.replace('newQuestion(false);\n\n</script>', 'newQuestion(false); window.__storyTest={state,handlePolyFrame,matcher,listenStory,sound,STORY_DAYS};\n\n</script>')
with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':390,'height':844})
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.set_content(html,wait_until='load')
  page.wait_for_timeout(600)
  print('Errors after load:',errors);print('Title:',page.title());print('initial',page.locator('#taskTitle').inner_text())
  page.locator('#storyMode').click()
  print('Errors after click:',errors);print('Story:',page.locator('#taskTitle').inner_text(),page.locator('#storyPanel').is_visible())
  assert page.locator('#storyPanel').is_visible()
  assert page.locator('#storyDay').locator('option').count() == 30
  # Keyboard a note and ensure progression works with no mic
  page.locator('#keyboardDetails summary').click()
  # First note of Ode to Joy = MIDI 64, choose octave 4 and click Mi
  page.locator('#pianoKeyboard [data-midi="64"]').click()
  page.wait_for_timeout(950)
  print('After correct key:',page.locator('#progressText').inner_text())
  assert page.locator('#progressText').inner_text().startswith('Note 2')
  page.locator('#storyTwoHands').click()
  page.screenshot(path='/mnt/data/nota_story_work/story_two_hands.png',full_page=True)
  print('Story hands:',page.locator('#storyStatus').inner_text())
  assert 'accord' in page.locator('#storyStatus').inner_text().lower()
  page.evaluate('''() => {
    const {state,handlePolyFrame,matcher}=window.__storyTest;
    state.micOn=true;state.audioBlockedUntil=0; matcher.reset(false);
    const bad=[48,52,55,62].map(midi=>({midi,prob:.97}));
    const good=[48,52,55,64].map(midi=>({midi,prob:.97}));
    const emit=(notes,t)=>handlePolyFrame({notes,time:t,model:'fake',cpuLoad:.20,latencyMs:45});
    emit(bad,30000); emit(bad,30200);
    if(state.tried!==1) throw Error('A wrong chord must consume one attempt');
    emit(bad,30300); // sustained wrong chord cannot consume another attempt
    if(state.tried!==1) throw Error('Held wrong chord must not consume again');
    state.audioBlockedUntil=0; // simulate elapsed feedback sound
    emit(good,30400);emit(good,30520);
    if(!state.pending||state.successes!==1) throw Error('Correct chord should validate');
    state.micOn=false;
  }''')
  page.wait_for_timeout(650)
  assert page.locator('#progressText').inner_text().startswith('Note 2')
  print('Two hands simulated chord valid/invalid: PASS')
  timings=page.evaluate('''async () => {
    const {state,listenStory,sound,STORY_DAYS} = window.__storyTest;
    state.micOn = false;
    let played = [];
    sound.activate = async () => {};
    sound.tone = (midi, at, duration, volume) => played.push({midi,at,duration,volume});
    await listenStory();
    const day = STORY_DAYS[state.storyDay];
    const expected = day.right.length + day.chords.length * 3;
    return {count:played.length,expected,first:played[0],last:played.at(-1),duration:day.durations.reduce((a,b)=>a+b,0)*60/day.tempo};
  }''')
  assert timings['count']==timings['expected'],timings
  assert timings['first']['at']==0,timings
  assert timings['last']['at'] < timings['duration'],timings
  page.locator('#storyOneHand').click()
  page.locator('#readingMode').click()
  assert not page.locator('#storyPanel').is_visible()
  page.locator('#earMode').click()
  assert page.locator('#earPanel').is_visible()
  print('Errors',errors)
  assert not errors,errors
  page.screenshot(path='/mnt/data/nota_story_work/story_preview.png',full_page=True)
  browser.close()
