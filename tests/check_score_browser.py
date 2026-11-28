"""Chromium interface smoke with local ES modules embedded for an offline browser test.
This verifies UI, not real microphone input or Android orientation permission.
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
    symbol_names=imp.split('{')[1].split('}')[0].replace(' ','').split(',')
    assert imp in html
    html=html.replace(imp,"const {"+','.join(symbol_names)+"} = (()=>{\n"+module+"\nreturn {"+','.join(symbol_names)+"};\n})();")
html=html.replace('newQuestion(false);\n\n</script>', 'newQuestion(false); window.__scoreTest={state,submitStoryAnswer,renderStoryQuestion,changeStoryHands,closeScoreView};\n\n</script>')
with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
  context=browser.new_context(viewport={'width':880,'height':414},device_scale_factor=1,has_touch=True,is_mobile=True)
  page=context.new_page()
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.set_content(html,wait_until='load')
  page.locator('#storyMode').click()
  page.locator('#storyScoreButton').click()
  page.wait_for_timeout(450)
  assert page.locator('#scoreOverlay').is_visible(), 'Fullscreen score not opened'
  assert page.locator('#storyDay option').count()==30
  page.locator('#scoreHelpButton').click()
  assert page.locator('#storyHelpDialog').is_visible()
  assert 'Noire' in page.locator('#storyHelpDialog').inner_text()
  assert 'Croche' in page.locator('#storyHelpDialog').inner_text()
  page.locator('#storyHelpClose').click()
  assert not page.locator('#storyHelpDialog').is_visible()
  assert page.locator('#scoreFullSvg [data-score-step]').count()==30
  assert page.locator('#scoreFullSvg .score-notehead').count()==30
  assert page.locator('#scoreFullSvg .score-whole').count()==0
  assert page.locator('#scoreProgress').inner_text().startswith('Note 1 / 30')
  page.screenshot(path=str(root/'score_landscape_one_hand.png'))
  # User scroll is respected until the explicit follow button.
  page.locator('#scoreScroller').dispatch_event('pointerdown')
  assert page.locator('#scoreFollowButton').is_visible()
  page.locator('#scoreScroller').evaluate('(el)=>{el.scrollLeft=1100;}')
  page.evaluate('''() => window.__scoreTest.submitStoryAnswer([64],'keyboard')''')
  page.wait_for_timeout(750)
  assert page.locator('#scoreProgress').inner_text().startswith('Note 2')
  assert page.locator('#scoreScroller').evaluate('(el)=>el.scrollLeft')>900, 'Manual scroll was overridden'
  page.locator('#scoreFollowButton').click()
  page.wait_for_timeout(700)
  assert not page.locator('#scoreFollowButton').is_visible()
  assert page.locator('#scoreScroller').evaluate('(el)=>el.scrollLeft') < 100
  page.set_viewport_size({'width':650,'height':350})
  page.wait_for_timeout(120)
  assert page.locator('#scoreFullSvg').bounding_box()['height'] <= page.locator('#scoreScroller').bounding_box()['height'] + 2
  # Settings from overlay remain modal & usable.
  page.locator('#scoreSettingsButton').click()
  assert page.locator('#settingsDialog').is_visible()
  page.locator('#attemptsSelect').select_option('5')
  page.locator('#saveSettings').click()
  assert not page.locator('#settingsDialog').is_visible()
  assert '5 essai' in page.locator('#scoreProgress').inner_text() or '5 essai' in page.locator('#scoreProgress').inner_text().lower()
  page.locator('#scoreCloseButton').click()
  assert not page.locator('#scoreOverlay').is_visible()
  page.locator('#storyTwoHands').click()
  page.locator('#storyScoreButton').click()
  page.wait_for_timeout(150)
  assert page.locator('#scoreFullSvg .score-whole').count()==24
  assert page.locator('#scoreFullSvg .score-staff-line').count()==10
  page.screenshot(path=str(root/'score_landscape_two_hands.png'))
  assert not errors,errors
  page.locator('#scoreCloseButton').click()
  page.locator('#readingMode').click()
  assert page.locator('#storyScoreButton').is_hidden()
  print('PASS: story score open/close, 1/2 hands, settings, scrolling, note follow, existing modes')
  browser.close()
