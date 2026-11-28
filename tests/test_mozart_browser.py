"""Vérification Chromium de Mozart K.545, sans microphone acoustique."""
import threading
import unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from tools.nota_server import NotaHandler

ROOT=Path(__file__).resolve().parents[1]
class MozartBrowserTest(unittest.TestCase):
 def setUp(self):
  NotaHandler.root=ROOT
  NotaHandler.html=(ROOT/'index.html').read_bytes()
  NotaHandler.cached_mozart=None
  self.server=ThreadingHTTPServer(('127.0.0.1',0),NotaHandler)
  self.thread=threading.Thread(target=self.server.serve_forever,daemon=True)
  self.thread.start()
 def tearDown(self):
  self.server.shutdown();self.server.server_close();self.thread.join()
 def test_full_score_mozart(self):
  with sync_playwright() as driver:
   browser=driver.chromium.launch(headless=True,args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':960,'height':520},locale='fr-FR')
   errors=[]
   page.on('pageerror',lambda error:errors.append(str(error)))
   base='http://127.0.0.1:'+str(self.server.server_port)
   page.goto(base+'/integrale.html?piece=mozart-k545',wait_until='domcontentloaded')
   page.wait_for_function("document.querySelector('#pageNum').textContent.includes('/')")
   self.assertIn('Mozart',page.locator('#integralTitle').inner_text())
   self.assertIn('73 mesures',page.locator('#warning').inner_text())
   self.assertIn('146 passages',page.locator('#warning').inner_text())
   self.assertEqual(page.locator('#chapter').input_value(),'1')
   self.assertIn('Étape 1/',page.locator('#progress').inner_text())
   self.assertTrue(page.locator('#chapter option[value="2"]').evaluate('(el)=>el.disabled'))
   page.locator('#two').click()
   self.assertIn('Jour 1',page.locator('#chapterInfo').inner_text())
   self.assertIn('Mozart',page.locator('#sourceLink').inner_text())
   self.assertGreater(page.locator('#canvas svg .notehead').count(),0)
   page.locator('#one').click()
   page.locator('details').first.locator('summary').click()
   notes=[x.inner_text() for x in page.locator('#expected .pitch').all()]
   self.assertGreater(len(notes),0)
   for label in notes:
    page.locator('#manual button').filter(has_text=label).first.click()
   page.locator('#manualSubmit').click()
   self.assertIn('Étape 2/',page.locator('#progress').inner_text())
   page.reload()
   page.wait_for_function("document.querySelector('#pageNum').textContent.includes('/')")
   self.assertIn('Étape 2/',page.locator('#progress').inner_text())
   page.locator('#chapter').select_option('free')
   self.assertIn('146 passages',page.locator('#chapterInfo').inner_text())
   self.assertFalse(errors,'Erreurs navigateur : '+str(errors))
   browser.close()
