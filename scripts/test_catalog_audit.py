"""Regression tests for scripts/catalog-audit.py. Run: npm run test:py"""

import importlib.util
import shutil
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

    def test_file_without_timestamps_must_say_pending(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            url = "https://youtu.be/abc"
            write_episode(root, "stub", "## Transcript\n\nTranscript pending.\n", url, None)
            write_episode(root, "empty", "## Transcript\n\n", url, None)
            write_episode(root, "notes", "## Topics\n\n- one\n", url, None)
            catalog = catalog_audit.audit(root / "content" / "transcripts")
            self.assertEqual(catalog.of("pending"), {"stub"})
            self.assertEqual(
                catalog_audit.rule_failures(catalog),
                ["no timestamps and not marked pending: empty, notes"],
            )

    def test_missing_youtube_fails_the_rules(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_episode(root, "ep", "## Transcript\n\n[00:00:01] hi\n", None, None)
            catalog = catalog_audit.audit(root / "content" / "transcripts")
            self.assertEqual(catalog_audit.rule_failures(catalog), ["missing youtube_url: ep"])

    def test_empty_catalog_fails(self):
        self.assertEqual(
            catalog_audit.rule_failures(catalog_audit.Catalog()),
            ["no transcript files found"],
        )

    def test_live_catalog_follows_the_rules(self):
        catalog = catalog_audit.audit(catalog_audit.TRANSCRIPTS)
        self.assertEqual(catalog_audit.rule_failures(catalog), [])

    def test_adding_episodes_to_the_live_catalog_still_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            folder = root / "content" / "transcripts"
            shutil.copytree(catalog_audit.TRANSCRIPTS, folder)
            before = len(catalog_audit.audit(folder).records)
            url = "https://youtu.be/abc"
            write_episode(root, "new-full", "## Transcript\n\n[00:00:01] hi\n", url, None)
            write_episode(root, "new-stub", "## Transcript\n\nTranscript pending.\n", url, None)
            catalog = catalog_audit.audit(folder)
            self.assertEqual(len(catalog.records), before + 2)
            self.assertEqual(catalog_audit.rule_failures(catalog), [])

    def test_andy_minton_is_timestamped_without_a_heading(self):
        path = catalog_audit.TRANSCRIPTS / "2026-04-26-andy-minton-hangry-animals.md"
        # Drop the heading if one is ever added, so the example keeps its point.
        text = path.read_text(encoding="utf-8").replace("## Transcript", "")
        kind, count, _youtube, _thumb, has_heading = catalog_audit.classify_text(text)
        self.assertEqual(kind, "timestamped")
        self.assertGreater(count, 0)
        self.assertFalse(has_heading)


if __name__ == "__main__":
    unittest.main()
