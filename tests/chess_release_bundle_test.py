import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile

from chess_release_bundle import BundleError, pack

REV = "a" * 40


class ReleaseBundleTest(unittest.TestCase):
    def setUp(self):
        self.home = tempfile.TemporaryDirectory()
        self.addCleanup(self.home.cleanup)
        self.root = Path(self.home.name) / "dist"
        self.root.mkdir()
        for path, content in {
            "social/chess-predict-v1.jpg": "image fixture",
            "index.html": (f'<meta name="chess-build-info" content="public_v1_04122026_11.34" data-source="{REV}">'
                           '<script src="/assets/index-test1234.js"></script><link href="/assets/index-test5678.css">'),
            "assets/index-test1234.js": "/* app */",
            "assets/index-test5678.css": "/* styles */",
            **{"assets/favicon-"+color+"-test1234.svg": "<svg/>" for color in ("green", "blue", "amber", "violet")},
            "engine/stockfish-19-lite-single.js": "/* engine */",
            "engine/stockfish-19-lite-single.wasm": "engine binary",
            "engine/COPYING.txt": "GPL",
            "engine/SOURCE.md": "source link",
            "notices/chess.js-LICENSE.txt": "BSD",
        }.items():
            file = self.root / path
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text(content)
        self.out = self.root.parent / "chess-release.zip"

    def test_exact_bytes_and_deterministic_metadata(self):
        pack(self.root, self.out, REV)
        initial = self.out.read_bytes()
        pack(self.root, self.out, REV)
        self.assertEqual(self.out.read_bytes(), initial)
        with ZipFile(self.out) as archive:
            self.assertEqual(archive.testzip(), None)
            meta = json.loads(archive.read("chess-release.json"))
            self.assertEqual(meta["commit"], REV)
            self.assertEqual(meta["app"], "chess-predict")
            self.assertEqual(archive.read("chess-build.txt"), (REV + "\n").encode())
            self.assertEqual(set(archive.namelist()), set(meta["files"]) | {"chess-release.json"})
            for name, digest in meta["files"].items():
                self.assertEqual(digest, hashlib.sha256(archive.read(name)).hexdigest())

    def test_reject_stale_missing_or_duplicate_build_metadata(self):
        article = self.root / "index.html"
        fixture = article.read_text()
        stale = fixture.replace(REV, "b" * 40)
        missing = fixture.replace("chess-build-info", "not-build-info")
        malformed = fixture.replace("public_v1_", "local_dev_")
        for changed in (stale, missing, malformed, fixture + fixture):
            article.write_text(changed)
            with self.assertRaisesRegex(BundleError, "build information"):
                pack(self.root, self.out, REV)
            self.assertFalse(self.out.exists())

    def test_refuse_unlisted_files_and_removed_licence(self):
        extra = self.root / "private.txt"
        extra.write_text("not a public asset")
        with self.assertRaises(BundleError):
            pack(self.root, self.out, REV)
        extra.unlink()
        (self.root / "engine/COPYING.txt").unlink()
        with self.assertRaises(BundleError):
            pack(self.root, self.out, REV)
        self.assertFalse(self.out.exists())

    def test_require_the_named_social_image(self):
        image = self.root / "social/chess-predict-v1.jpg"
        image.rename(image.with_name("unreviewed.jpg"))
        with self.assertRaises(BundleError):
            pack(self.root, self.out, REV)
        self.assertFalse(self.out.exists())

    def test_refuse_links_invalid_commit_and_mismatched_entry(self):
        article = self.root / "index.html"
        with self.assertRaises(BundleError):
            pack(self.root, self.out, "main")
        article.write_text('<script src="/assets/index-other.js"></script>')
        with self.assertRaises(BundleError):
            pack(self.root, self.out, REV)
        external = self.root.parent / "outside"
        external.write_text("outside")
        article.unlink()
        article.symlink_to(external)
        with self.assertRaises(BundleError):
            pack(self.root, self.out, REV)
