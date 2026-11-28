#!/usr/bin/env python3
"""Importer une partition piano MusicXML sans inventer de notes ni de rythmes.

Le JSON obtenu est une archive d'événements musicaux destinée aux futures
versions du moteur de jeu. L'importation n'implique PAS que Nota sache déjà
afficher ni jouer fidèlement ce format (reprises, 8va, polyphonie, etc.).
"""
from __future__ import annotations
import argparse
from fractions import Fraction
import json
from pathlib import Path
import xml.etree.ElementTree as ET

STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
TAGS = {"attributes", "note", "backup", "forward", "direction",
        "barline", "print", "harmony", "sound"}

def val(node, path, default=None):
    item = node.find(path) if node is not None else None
    return (item.text or "").strip() if item is not None and item.text is not None else default

def read_score(content: bytes, *, source_url: str, license_: str) -> dict:
    if b"<!ENTITY" in content.upper():
        raise ValueError("Entités XML personnalisées interdites")
    root = ET.fromstring(content)
    if root.tag != "score-partwise":
        raise ValueError("MusicXML score-partwise obligatoire")
    if not license_ or not source_url:
        raise ValueError("Licence et adresse de source obligatoires")
    parts = root.findall("part")
    if len(parts) != 1:
        raise ValueError("Une unique partie Piano est requise pour le moment")
    title = val(root, "./work/work-title") or val(root, "movement-title") or "Sans titre"
    composer = next(((x.text or "").strip() for x in root.findall("./identification/creator")
                     if x.attrib.get("type") == "composer"), "")
    divisions, key, meter = None, 0, [4, 4]
    measures, count = [], 0
    for order, measure in enumerate(parts[0].findall("measure")):
        number = measure.get("number", str(order+1))
        cursor, last = Fraction(0), {}
        notes, rests, markers = [], [], []
        length = Fraction(0)
        for node in list(measure):
            tag = node.tag
            if tag not in TAGS:
                raise ValueError(f"{title} mesure {number}: élément non géré {tag}")
            if tag == "attributes":
                d = val(node, "divisions")
                if d is not None:
                    divisions = int(d)
                    if divisions <= 0:
                        raise ValueError("Divisions invalides")
                k = val(node, "./key/fifths")
                if k is not None:
                    key = int(k)
                a, b = val(node, "./time/beats"), val(node, "./time/beat-type")
                if a is not None and b is not None:
                    if not a.isdigit() or not b.isdigit():
                        raise ValueError("Signature de temps complexe : vérifier manuellement")
                    meter = [int(a), int(b)]
            elif tag in ("backup", "forward"):
                if not divisions:
                    raise ValueError("Divisions non définies")
                d = Fraction(int(val(node, "duration")), divisions)
                cursor += (-d if tag == "backup" else d)
                if cursor < 0:
                    raise ValueError(f"Retour avant le début de la mesure {number}")
            elif tag == "barline":
                repeat = node.find("repeat")
                ending = node.find("ending")
                if repeat is not None or ending is not None:
                    item = {"position": node.get("location", "right")}
                    if repeat is not None:
                        item["repeat"] = repeat.get("direction")
                        if repeat.get("times"):
                            item["times"] = int(repeat.get("times"))
                    if ending is not None:
                        item["ending"] = {"number": ending.get("number"),
                                          "type": ending.get("type")}
                    markers.append(item)
            elif tag == "direction":
                # Preserve 8va/8vb for correct display and an integrity check.
                for shift in node.findall("./direction-type/octave-shift"):
                    markers.append({"octaveShift": {"type": shift.get("type"),
                                   "size": shift.get("size", "8"),
                                   "number": shift.get("number", "1")},
                                    "position": float(cursor),
                                    "staff": int(val(node, "staff", "1"))})
            elif tag == "note":
                if not divisions:
                    raise ValueError("Divisions non définies")
                voice, staff = val(node, "voice", "1"), int(val(node, "staff", "1"))
                grace, chord = node.find("grace") is not None, node.find("chord") is not None
                duration = val(node, "duration")
                if duration is None and not grace:
                    raise ValueError(f"Note sans durée mesure {number}")
                dur = Fraction(0) if grace else Fraction(int(duration), divisions)
                if chord:
                    start = last.get((voice, staff))
                    if start is None:
                        raise ValueError(f"Accord sans note de base mesure {number}")
                else:
                    start = cursor
                    last[voice, staff] = start
                    cursor += dur
                length = max(length, start+dur)
                item = {"t": float(start), "d": float(dur),
                        "staff": staff, "voice": voice,
                        "type": val(node, "type", ""), "dots": len(node.findall("dot")),
                        "grace": grace, "chord": chord}
                if node.find("rest") is not None:
                    rests.append(item)
                else:
                    pitch = node.find("pitch")
                    if pitch is None:
                        raise ValueError(f"Note sans hauteur mesure {number}")
                    letter = val(pitch, "step")
                    octave, alter = int(val(pitch, "octave")), int(val(pitch, "alter", "0"))
                    if letter not in STEP or not -2 <= alter <= 2:
                        raise ValueError(f"Altération non supportée mesure {number}")
                    midi = (octave+1)*12 + STEP[letter] + alter
                    if not 21 <= midi <= 108:
                        raise ValueError(f"Hauteur hors piano {midi} mesure {number}")
                    item.update({"midi": midi, "letter": letter, "octave": octave, "alter": alter,
                                 "accidental": val(node, "accidental"),
                                 "ties": [t.get("type") for t in node.findall("tie")]})
                    notes.append(item)
                    count += 1
        measures.append({"number": number, "order": order, "meter": meter[:],
                         "keyFifths": key, "divisions": divisions,
                         "length": float(length), "notes": notes,
                         "rests": rests, "markers": markers})
    return {"schema": 1, "title": title, "composer": composer,
            "sourceUrl": source_url, "license": license_,
            "measureCount": len(measures), "noteCount": count, "measures": measures}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--source-url", required=True)
    parser.add_argument("--license", required=True)
    args = parser.parse_args()
    score = read_score(args.source.read_bytes(), source_url=args.source_url, license_=args.license)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(score, ensure_ascii=False, separators=(",",":"))+"\n", encoding="utf-8")
    print(f"{score['title']}: {score['measureCount']} mesures, {score['noteCount']} notes écrites")

if __name__ == "__main__":
    main()
