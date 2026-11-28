"""Headless Chromium smoke test of the actual complete-score user journey.

GitHub Actions installs Playwright Chromium; the acoustic microphone remains
simulated/not available and is not certified by these tests.
"""
from pathlib import Path
import threading
import unittest
from http.server import ThreadingHTTPServer

from playwright.sync_api import sync_playwright
from tools.nota_server import NotaHandler

ROOT=Path(__file__).resolve().parents[1]
class FullScoreBrowserTest(unittest.TestCase):
 def setUp(self):
  NotaHandler.root=ROOT
  NotaHandler.html=(ROOT/'index.html').read_bytes()
  NotaHandler.cached_integral=None
  self.server=ThreadingHTTPServer(('127.0.0.1',0),NotaHandler)
  self.thread=threading.Thread(target=self.server.serve_forever,daemon=True)
  self.thread.start()
 def tearDown(self):
  self.server.shutdown();self.server.server_close();self.thread.join()
 def test_full_score_journey(self):
  with sync_playwright() as driver:
   browser=driver.chromium.launch(headless=True,args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':960,'height':520},locale='fr-FR')
   errors=[]
   page.on('pageerror',lambda error:errors.append(str(error)))
   base='http://127.0.0.1:'+str(self.server.server_port)
   page.goto(base,wait_until='domcontentloaded')
   page.locator('#storyMode').click()
   page.locator('#integralLink').click()
   page.wait_for_url('**/integrale.html')
   page.wait_for_function("document.querySelector('#pageNum').textContent.includes('/')")
   self.assertIn('Étape 1/',page.locator('#progress').inner_text())
   self.assertIn('106 mesures',page.locator('#warning').inner_text())
   page.locator('#two').click()
   self.assertIn('Étape 1/',page.locator('#progress').inner_text())
   page.locator('#next').click()
   self.assertIn('2 / ',page.locator('#pageNum').inner_text())
   page.locator('#follow').click()
   self.assertIn('1 / ',page.locator('#pageNum').inner_text())
   page.locator('#one').click()
   expected=[s.inner_text() for s in page.locator('#expected .pitch').all()]
   self.assertGreater(len(expected),0)
   page.locator('details').first.locator('summary').click()
   for label in expected:
    page.locator('#manual button').filter(has_text=label).first.click()
   page.locator('#manualSubmit').click()
   self.assertIn('Étape 2/',page.locator('#progress').inner_text())
   page.locator('#preview').click()
   self.assertIn('Arrêter',page.locator('#preview').inner_text())
   page.locator('#preview').click()
   self.assertIn('Écouter',page.locator('#preview').inner_text())
   self.assertFalse(errors,'Erreurs navigateur : '+str(errors))
   browser.close()
