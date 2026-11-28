"""Protéger l'étiquetage explicite des extraits non certifiés."""
import unittest
from pathlib import Path
PAGE = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8")
class EditionStatusTest(unittest.TestCase):
    def test_ui_provisional_status(self):
        self.assertIn('id="storyEditionStatus"', PAGE)
        self.assertIn('Extrait pédagogique de 8 mesures', PAGE)
        self.assertIn("(extrait)", PAGE)
        self.assertIn("Ouvrir la partition de l’extrait", PAGE)
        self.assertNotIn("Ouvrir la partition complète en plein écran", PAGE)
