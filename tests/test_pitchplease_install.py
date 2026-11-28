"""Offline installer tests with a simulated npm tarball and its sha512 SRI."""
import base64
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import patch

ROOT=Path(__file__).resolve().parents[1]
module_path=ROOT / 'scripts' / 'install-pitchplease.py'
spec=importlib.util.spec_from_file_location('install_pitchplease', module_path)
installer=importlib.util.module_from_spec(spec)
spec.loader.exec_module(installer)


def tar_package(missing=False):
    blob=io.BytesIO()
    with tarfile.open(fileobj=blob,mode='w:gz') as archive:
        files={'package/pitchplease.js':b'export const create=()=>{};',
               'package/engine/worklet.js':b'// placeholder',
               'package/models/piano.bin':b'fake-model'}
        if missing: files.pop('package/models/piano.bin')
        for name,data in files.items():
            info=tarfile.TarInfo(name); info.size=len(data)
            archive.addfile(info,io.BytesIO(data))
    return blob.getvalue()


class FakeResponse:
    def __init__(self,data):self._data=io.BytesIO(data)
    def read(self,n=-1): return self._data.read(n)
    def __enter__(self):return self
    def __exit__(self,*args):return None


class InstallerTest(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.old_target=installer.TARGET
        installer.TARGET=Path(self.temp.name)
    def tearDown(self):
        installer.TARGET=self.old_target
        self.temp.cleanup()
    def run_installer(self,archive,good_hash=True):
        digest=hashlib.sha512(archive if good_hash else b'corrupt').digest()
        meta={'version':installer.VERSION,'dist':{'tarball':'https://registry.npmjs.org/download.tgz',
              'integrity':'sha512-'+base64.b64encode(digest).decode()}}
        def urlopen(url,timeout):
            return FakeResponse(json.dumps(meta).encode() if url==installer.REGISTRY else archive)
        with patch.object(installer.urllib.request,'urlopen',side_effect=urlopen):
            installer.main()
    def test_extracts_only_pinned_validated_model(self):
        self.run_installer(tar_package())
        self.assertTrue((installer.TARGET/'models/piano.bin').exists())
        self.assertTrue((installer.TARGET/'engine/worklet.js').exists())
        self.assertIn('3.1.0',(installer.TARGET/'VERSION.txt').read_text())
        self.run_installer(tar_package())
    def test_corrupted_archive_not_installed(self):
        with self.assertRaises(RuntimeError): self.run_installer(tar_package(),good_hash=False)
        self.assertFalse((installer.TARGET/'pitchplease.js').exists())
    def test_missing_model_not_installed(self):
        with self.assertRaises(RuntimeError): self.run_installer(tar_package(missing=True))
        self.assertFalse((installer.TARGET/'pitchplease.js').exists())

if __name__=='__main__':unittest.main()
