"""Contrôles structurels reproductibles avec Python standard."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / 'index.html').read_text(encoding='utf-8')

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=set(); self.scripts=0; self.links=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if a.get('id'): self.ids.add(a['id'])
        if tag=='script': self.scripts += 1
        if tag in ('script','link'):
            self.links.append(a.get('src') or a.get('href') or '')

class SmokeTest(unittest.TestCase):
    def setUp(self):
        self.page=PageParser();self.page.feed(HTML)
    def test_components(self):
        for control in ('micButton','readingMode','earMode','staffSvg','settingsDialog','pianoKeyboard','microDiagnostic'):
            self.assertIn(control,self.page.ids)
    def test_microphone_and_music_code(self):
        for function in ('getUserMedia','detectPitch','newQuestion','playQuestion'):
            self.assertIn(function,HTML)
    def test_self_contained(self):
        self.assertEqual(self.page.scripts,1)
        self.assertFalse(any(x.startswith(('http://','https://','./')) for x in self.page.links))

if __name__ == '__main__': unittest.main()
