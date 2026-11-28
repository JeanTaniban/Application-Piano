"""Server integration: only the pinned full score can be loaded."""
import json
from pathlib import Path
import threading
import unittest
from urllib.request import urlopen
from urllib.error import HTTPError
from http.server import ThreadingHTTPServer
from tools.nota_server import NotaHandler

ROOT=Path(__file__).resolve().parents[1]
class FullScoreAPITest(unittest.TestCase):
 def setUp(self):
  NotaHandler.root=ROOT
  NotaHandler.html=(ROOT/'index.html').read_bytes()
  NotaHandler.cached_integral=None
  NotaHandler.cached_mozart=None
  self.server=ThreadingHTTPServer(('127.0.0.1',0),NotaHandler)
  self.port=self.server.server_port
  self.thread=threading.Thread(target=self.server.serve_forever,daemon=True)
  self.thread.start()
 def tearDown(self):
  self.server.shutdown();self.server.server_close();self.thread.join()
 def get(self,path):
  return urlopen('http://127.0.0.1:'+str(self.port)+path,timeout=5)
 def test_integral_html_and_source(self):
  with self.get('/integrale.html') as page:
   self.assertEqual(page.status,200)
   self.assertIn(b'integral-ui.mjs',page.read())
  with self.get('/api/score/fuer-elise') as response:
   data=json.load(response)
   self.assertEqual(data['measureCount'],106)
   self.assertEqual(data['noteCount'],815)
   self.assertEqual(len(data['measures']),106)
   self.assertEqual(data['license'],'OpenScore (CC0)')
  with self.get('/src/integral-score.mjs') as response:
   self.assertEqual(response.status,200)
  with self.get('/api/score/mozart-k545') as response:
   data=json.load(response)
   self.assertEqual(data['measureCount'],73)
   self.assertEqual(data['noteCount'],1279)
   self.assertIn('MIT',data['license'])
 def test_deny_other_private_files(self):
  for path in ('/scores/source/fuer-elise.musicxml','/scores/source/mozart-k545-mvt1.musicxml','/api/score/anything','/tools/nota_server.py',
               '/.git/config','/docs/CDC-MISSION-EDITIONS-INTEGRALES.md'):
   with self.assertRaises(HTTPError):
    self.get(path)
