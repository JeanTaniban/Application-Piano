"""Vérifier la progression sur les véritables attaques de Für Elise."""
import threading
import unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from tools.nota_server import NotaHandler

ROOT=Path(__file__).resolve().parents[1]
class ChapterBrowserTest(unittest.TestCase):
 def setUp(self):
  NotaHandler.root=ROOT
  NotaHandler.html=(ROOT/'index.html').read_bytes()
  NotaHandler.cached_integral=None
  self.server=ThreadingHTTPServer(('127.0.0.1',0),NotaHandler)
  self.thread=threading.Thread(target=self.server.serve_forever,daemon=True)
  self.thread.start()
 def tearDown(self):
  self.server.shutdown();self.server.server_close();self.thread.join()
 def test_full_first_day_and_unlock(self):
  with sync_playwright() as driver:
   browser=driver.chromium.launch(headless=True,args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':960,'height':520},locale='fr-FR')
   errors=[]
   page.on('pageerror',lambda error:errors.append(str(error)))
   base='http://127.0.0.1:'+str(self.server.server_port)
   page.goto(base+'/integrale.html',wait_until='domcontentloaded')
   page.wait_for_function("document.querySelector('#pageNum').textContent.includes('/')")
   self.assertEqual(page.locator('#chapter').input_value(),'1')
   self.assertIn('Jour 1',page.locator('#chapterInfo').inner_text())
   initial=page.evaluate("""() => ({unlocked:localStorage.getItem('nota-integral-chapters-v1-1-unlocked'), options:[...document.querySelectorAll('#chapter option')].slice(0,4).map(el=>({value:el.value,disabled:el.disabled})),selection:document.querySelector('#chapter').value})""")
   self.assertTrue(page.locator('#chapter option[value="2"]').evaluate('(el)=>el.disabled'), str(initial))
   page.locator('details').first.locator('summary').click()
   total=0
   for _ in range(120):
    if page.locator('#nextChapter').is_visible():break
    expected=[s.inner_text() for s in page.locator('#expected .pitch').all()]
    self.assertTrue(expected,'Attaque attendue absente avant la fin')
    for note in expected:
     page.locator('#manual button').filter(has_text=note).first.click()
    page.locator('#manualSubmit').click()
    total+=1
   self.assertGreater(total,6)
   self.assertTrue(page.locator('#nextChapter').is_visible(),'Le jour 1 ne se termine pas')
   self.assertFalse(page.locator('#chapter option[value="2"]').evaluate('(el)=>el.disabled'))
   self.assertIn('Jour 1 validé',page.locator('#message').inner_text())
   page.locator('#nextChapter').click()
   self.assertEqual(page.locator('#chapter').input_value(),'2')
   self.assertIn('Étape 1/',page.locator('#progress').inner_text())
   page.reload()
   page.wait_for_function("document.querySelector('#pageNum').textContent.includes('/')")
   self.assertEqual(page.locator('#chapter').input_value(),'2')
   page.locator('#two').click()
   self.assertEqual(page.locator('#chapter').input_value(),'1')
   self.assertTrue(page.locator('#chapter option[value="2"]').evaluate('(el)=>el.disabled'),
     str(page.evaluate("() => ({day:document.querySelector('#chapter').value, left:localStorage.getItem('nota-integral-chapters-v1-1-unlocked'), right:localStorage.getItem('nota-integral-chapters-v1-2-unlocked')})")))
   page.locator('#one').click()
   self.assertEqual(page.locator('#chapter').input_value(),'2')
   page.locator('#chapter').select_option('free')
   self.assertIn('mode libre',page.locator('#chapterInfo').inner_text().lower())
   page.locator('#chapter').select_option('1')
   self.assertIn('Jour 1',page.locator('#progress').inner_text())
   self.assertFalse(errors,'Erreur navigateur : '+str(errors))
   browser.close()
