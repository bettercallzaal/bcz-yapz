"""Tests for scripts/new-ep.py. Run: npm run test:py"""

import contextlib
import importlib.util
import io
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("new_ep", HERE / "new-ep.py")
new_ep = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(new_ep)


def scaffold(upcoming: str) -> str:
    """Publish episode 35 as aaron-eat in a temp repo with this upcoming file."""
    with tempfile.TemporaryDirectory() as t:
        root = Path(t)
        transcripts = root / "content" / "transcripts"
        transcripts.mkdir(parents=True)
        (root / "content" / "upcoming").mkdir()
        (root / "content" / "upcoming" / "35-aaron.md").write_text(upcoming, encoding="utf-8")
        argv = ["new-ep.py", "--slug", "aaron-eat", "--guest", "Aaron", "--episode", "35", "--date", "2026-12-23"]
        with mock.patch.multiple(new_ep, REPO=root, TRANSCRIPTS_DIR=transcripts,
                                 UPCOMING_DIR=root / "content" / "upcoming"), \
                mock.patch.object(sys, "argv", argv), contextlib.redirect_stdout(io.StringIO()):
            new_ep.main()
        return (transcripts / "2026-12-23-aaron-eat.md").read_text(encoding="utf-8")


class CommentSlugTest(unittest.TestCase):
    def test_same_key_when_the_show_moves_to_another_day(self):
        for day in ("2026-12-23", "2026-12-30"):
            out = scaffold(f"---\nepisode: 35\nstarts_at: {day}T01:00:00Z\n---\n")
            self.assertIn("\ncomment_slug: episode-35\n", out)

    def test_trailing_yaml_comments_are_ignored(self):
        out = scaffold("---\nepisode: 35 # next\nstarts_at: 2026-12-23T01:00:00Z # 8 PM ET\n---\n")
        self.assertIn("\ncomment_slug: episode-35\n", out)

    def test_episode_slug_wins(self):
        out = scaffold("---\nepisode: 35\nstarts_at: '2026-12-22T22:00:00Z'\nepisode_slug: chosen\n---\n")
        self.assertIn("\ncomment_slug: chosen\n", out)

    def test_no_key_without_a_matching_upcoming_file(self):
        out = scaffold("---\nepisode: 36\nstarts_at: 2027-01-05T22:00:00Z\n---\n")
        self.assertNotIn("comment_slug", out)



class ShortNameTest(unittest.TestCase):
    def test_new_episode_gets_the_guest_name_as_its_short_address(self):
        out = scaffold("---\nepisode: 35\nstarts_at: 2026-12-23T01:00:00Z\n---\n")
        self.assertIn("\nepisode: 35\nshort_name: aaron\nguest: Aaron\n", out)

    def test_name_is_lowercase_with_hyphens(self):
        self.assertEqual(new_ep.short_name_from("S.R. Chappell"), "s-r-chappell")
        self.assertEqual(new_ep.short_name_from("Alaskan Magpie"), "alaskan-magpie")

    def test_a_guest_who_comes_back_gets_the_next_free_name(self):
        self.assertEqual(new_ep.free_short_name("gigi", {"tom"}), "gigi")
        self.assertEqual(new_ep.free_short_name("gigi", {"gigi"}), "gigi-2")
        self.assertEqual(new_ep.free_short_name("gigi", {"gigi", "gigi-2"}), "gigi-3")


if __name__ == "__main__":
    unittest.main()
