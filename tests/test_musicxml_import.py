"""Tests indépendants de l'importation des vraies partitions."""
import sys
import unittest
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT / "tools"))
from import_musicxml import read_score

MOCK = b'''<score-partwise>
<work><work-title>Test piano</work-title></work>
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1"><measure number="1">
<attributes><divisions>24</divisions><time><beats>3</beats><beat-type>8</beat-type></time></attributes>
<note><pitch><step>C</step><octave>4</octave></pitch><duration>12</duration><voice>1</voice><staff>1</staff></note>
<note><chord/><pitch><step>E</step><octave>4</octave></pitch><duration>12</duration><voice>1</voice><staff>1</staff></note>
<note><rest/><duration>24</duration><voice>1</voice><staff>1</staff></note>
<backup><duration>36</duration></backup>
<note><pitch><step>C</step><octave>3</octave></pitch><duration>24</duration><voice>2</voice><staff>2</staff></note>
<note><pitch><step>G</step><octave>3</octave></pitch><duration>12</duration><voice>2</voice><staff>2</staff></note>
<barline location="right"><repeat direction="backward"/></barline>
</measure></part></score-partwise>'''

class MusicXMLImportTest(unittest.TestCase):
    def test_staffs_chords_rests_repeats(self):
        d = read_score(MOCK, source_url="test", license_="CC0")
        self.assertEqual(d["measureCount"], 1)
        self.assertEqual(d["noteCount"], 4)
        m = d["measures"][0]
        self.assertEqual(m["meter"], [3,8])
        self.assertEqual([x["midi"] for x in m["notes"]], [60,64,48,55])
        self.assertEqual([x["t"] for x in m["notes"]], [0,0,0,1])
        self.assertEqual(m["rests"][0]["t"], 0.5)
        self.assertEqual(m["length"], 1.5)
        self.assertEqual(m["markers"][0]["repeat"],"backward")
    def test_refuses_unsupported_input(self):
        for xml in (b"<html/>", b"<!DOCTYPE x [<!ENTITY x 'boom'>]><score-partwise/>"):
            with self.assertRaises((ValueError,ElementTree.ParseError)):
                read_score(xml, source_url="test", license_="CC0")
        with self.assertRaises(ValueError):
            read_score(MOCK, source_url="test", license_="")
    def test_full_source(self):
        source=ROOT / "scores/source/fuer-elise.musicxml"
        data = read_score(source.read_bytes(), source_url="OpenScore", license_="CC0")
        self.assertEqual(data["measureCount"],106)
        self.assertGreater(data["noteCount"],700)
        self.assertEqual(data["measures"][0]["meter"],[3,8])
        self.assertEqual(len([m for m in data["measures"] if any(x.get("repeat") == "backward" for x in m["markers"])]),2)
        self.assertEqual(len([m for m in data["measures"] if any("octaveShift" in x for x in m["markers"])]),2)

    def test_complete_mozart_source_is_importable(self):
        source=ROOT / "scores/source/mozart-k545-mvt1.musicxml"
        data=read_score(source.read_bytes(), source_url="sightreader/sheet-music", license_="MIT")
        self.assertEqual(data["measureCount"],73)
        self.assertGreater(data["noteCount"],900)
        self.assertTrue(any(note["staff"]==2 for m in data["measures"] for note in m["notes"]))
        self.assertEqual(sum(sum(mk.get("repeat")=="backward" for mk in m["markers"]) for m in data["measures"]),2)
        self.assertEqual(sum(sum(mk.get("repeat")=="forward" for mk in m["markers"]) for m in data["measures"]),1)
