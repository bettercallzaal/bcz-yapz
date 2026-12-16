"""Regression tests for scripts/catalog-audit.py. Run: npm run test:py"""

import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("catalog_audit", HERE / "catalog-audit.py")
catalog_audit = importlib.util.module_from_spec(_spec)
sys.modules["catalog_audit"] = catalog_audit
_spec.loader.exec_module(catalog_audit)


def write_episode(root: Path, slug: str, body: str, youtube: str | None, thumb: str | None) -> None:
    folder = root / "content" / "transcripts"
    folder.mkdir(parents=True, exist_ok=True)
    youtube_line = f"youtube_url: {youtube}\n" if youtube else ""
    thumb_line = f"thumbnail_override: {thumb}\n" if thumb else ""
    text = (
        "---\n"
        "title: Test\n"
        "show: BCZ YapZ\n"
        "guest: Test\n"
        "host: Zaal\n"
        f"{youtube_line}"
        f"{thumb_line}"
        "---\n\n"
        f"{body}"
    )
    (folder / f"{slug}.md").write_text(text, encoding="utf-8")


class ClassifyTest(unittest.TestCase):
    def test_timestamped_line_is_timestamped(self):
        kind, count, youtube, _thumb, has_heading = catalog_audit.classify_text(
            "---\nyoutube_url: https://www.youtube.com/watch?v=abc\n---\n\n"
            "## Transcript\n\n[00:01:02] hello\n"
        )
        self.assertEqual(kind, "timestamped")
        self.assertEqual(count, 1)
        self.assertEqual(youtube, "https://www.youtube.com/watch?v=abc")
        self.assertTrue(has_heading)

    def test_line_start_without_heading_is_timestamped(self):
        kind, count, _youtube, _thumb, has_heading = catalog_audit.classify_text(
            "---\nyoutube_url: https://youtu.be/abc\n---\n\n"
            "[00:00:00] [00:00:05] You better call.\n"
        )
        self.assertEqual(kind, "timestamped")
        self.assertEqual(count, 1)
        self.assertFalse(has_heading)

    def test_inline_timestamp_without_line_start_is_not_counted(self):
        kind, count, _youtube, _thumb, _heading = catalog_audit.classify_text(
            "---\nyoutube_url: https://youtu.be/abc\n---\n\n"
            "Hello [00:00:05] there.\n"
        )
        self.assertEqual(kind, "no_section")
        self.assertEqual(count, 0)

    def test_pending_stub_is_pending(self):
        kind, count, _youtube, _thumb, has_heading = catalog_audit.classify_text(
            "---\nyoutube_url: https://youtu.be/abc\n---\n\n## Transcript\n\nTranscript pending.\n"
        )
        self.assertEqual(kind, "pending")
        self.assertEqual(count, 0)
        self.assertTrue(has_heading)

    def test_missing_section_is_no_section(self):
        kind, count, _youtube, thumb, has_heading = catalog_audit.classify_text(
            "---\nyoutube_url: https://youtu.be/abc\nsummary: only metadata\n---\n\n## Topics\n\n- one\n"
        )
        self.assertEqual(kind, "no_section")
        self.assertEqual(count, 0)
        self.assertIsNone(thumb)
        self.assertFalse(has_heading)

    def test_extra_words_are_not_the_pending_stub(self):
        kind, _count, _youtube, _thumb, _heading = catalog_audit.classify_text(
            "---\nyoutube_url: https://youtu.be/abc\n---\n\n## Transcript\n\nTranscript pending later.\n"
        )
        self.assertEqual(kind, "other")

    def test_null_thumbnail_counts_as_absent(self):
        _kind, _count, _youtube, thumb, _heading = catalog_audit.classify_text(
            "---\nyoutube_url: https://youtu.be/abc\nthumbnail_override: null\n---\n\n"
            "## Transcript\n\n[00:00:01] hi\n"
        )
        self.assertIsNone(thumb)


class CatalogTest(unittest.TestCase):
    def test_missing_youtube_is_reported(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_episode(root, "ep", "## Transcript\n\n[00:00:01] hi\n", None, None)
            catalog = catalog_audit.audit(root / "content" / "transcripts")
            self.assertEqual(catalog.missing_youtube, ["ep"])

    def test_live_catalog_matches_main_baseline(self):
        catalog = catalog_audit.audit(catalog_audit.TRANSCRIPTS)
        self.assertEqual(catalog_audit.baseline_failures(catalog), [])
        self.assertEqual(len(catalog.records), 33)
        self.assertEqual(len(catalog.of("timestamped")), 26)
        self.assertEqual(catalog.of("no_section"), set())
        self.assertEqual(len(catalog.of("pending")), 7)
        andy = next(
            row
            for row in catalog.records
            if row.slug == "2026-04-26-andy-minton-hangry-animals"
        )
        self.assertEqual(andy.kind, "timestamped")
        self.assertFalse(andy.has_heading)
        self.assertEqual(andy.size_bytes, 37854)
        self.assertEqual(andy.timestamp_lines, 82)
        self.assertEqual(
            sum(row.timestamp_lines for row in catalog.records),
            4600,
        )


if __name__ == "__main__":
    unittest.main()
