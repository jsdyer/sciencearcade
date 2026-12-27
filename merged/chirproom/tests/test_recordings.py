"""The 2015 check may move its retrieval date, never rewrite the evidence."""
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from recordings import verify, verify_files
import source


class RecordingTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.data = Path(tmp.name) / "data"
        shutil.copytree(ROOT / "web/data", self.data)
        self.edition = self.data / "edition.json"

    def test_refresh_only_advances_retrieval(self):
        doc = json.loads(self.edition.read_bytes())
        del doc["retrieved"]
        with patch.object(source, "DATA", self.data):
            source.store(doc)
        verify_files(self.data)
        self.assertEqual(json.loads(self.edition.read_bytes()), doc)

    def test_substitution_never_replaces_the_previous_edition(self):
        before = self.edition.read_bytes()
        for field in ("trace", "sha256", "site"):
            doc = json.loads(before)
            doc["traces"][1][field] = doc["traces"][0][field]
            with self.subTest(field=field), patch.object(source, "DATA", self.data):
                with self.assertRaisesRegex(ValueError, "Review"):
                    source.store(doc)
                self.assertEqual(self.edition.read_bytes(), before)

    def test_unreviewed_fixed_editions_are_rejected(self):
        for name in ("GW170814", "figure-one"):
            doc = json.loads((self.data / (name + ".json")).read_bytes())
            doc["unexpected"] = 1
            with self.assertRaisesRegex(ValueError, "Review"):
                verify(name, doc)
