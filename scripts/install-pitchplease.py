#!/usr/bin/env python3
"""Install pinned PitchPlease 3.1.0 locally from official npm tarball.
Requires internet only at installation time; no Node.js needed.
Verifies registry-provided SHA512 integrity, file types and paths before extraction.
"""
import base64
import hashlib
import io
import json
from pathlib import Path
import tarfile
import urllib.request

VERSION = '3.1.0'
REGISTRY = f'https://registry.npmjs.org/@markusstrasser%2fpitchplease/{VERSION}'
ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / 'vendor' / 'pitchplease'
MAX_ARCHIVE = 12 * 1024 * 1024


def main():
    with urllib.request.urlopen(REGISTRY, timeout=25) as response:
        metadata = json.load(response)
    if metadata.get('version') != VERSION:
        raise RuntimeError('Version npm inattendue')
    dist = metadata['dist']
    integrity = dist['integrity']
    if not integrity.startswith('sha512-'):
        raise RuntimeError('Archive non signée en SHA512')
    tarball = dist['tarball']
    if not tarball.startswith('https://registry.npmjs.org/'):
        raise RuntimeError('Source du paquet inattendue')
    with urllib.request.urlopen(tarball, timeout=40) as response:
        data = response.read(MAX_ARCHIVE + 1)
    if len(data) > MAX_ARCHIVE:
        raise RuntimeError('Archive trop volumineuse')
    expected = base64.b64decode(integrity[7:], validate=True)
    if hashlib.sha512(data).digest() != expected:
        raise RuntimeError('Archive corrompue : SHA512 non conforme')
    allowed = {'pitchplease.js', 'LICENSE', 'LICENSE.md', 'package.json'}
    installed = []
    with tarfile.open(fileobj=io.BytesIO(data), mode='r:gz') as archive:
        files = archive.getmembers()
        for member in files:
            if not member.isfile() or not member.name.startswith('package/'):
                continue
            relative = member.name[len('package/'):]
            if relative in allowed or (relative.startswith(('engine/', 'models/')) and '..' not in Path(relative).parts):
                if member.size > MAX_ARCHIVE:
                    raise RuntimeError(f'Fichier trop volumineux : {relative}')
                installed.append((relative, archive.extractfile(member).read()))
    paths = {p for p, _ in installed}
    for needed in ('pitchplease.js', 'engine/worklet.js', 'models/piano.bin'):
        if needed not in paths:
            raise RuntimeError(f'Fichier absent du paquet : {needed}')
    for path, content in installed:
        dest = TARGET / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(content)
    (TARGET / 'VERSION.txt').write_text(f'{VERSION}\nsha512={integrity}\n', encoding='utf-8')
    print(f'PitchPlease {VERSION} installé : {len(installed)} fichiers ({len(data)} octets téléchargés).')
    print('Le moteur fonctionne désormais localement sur http://localhost:8000, sans CDN.')


if __name__ == '__main__':
    main()
