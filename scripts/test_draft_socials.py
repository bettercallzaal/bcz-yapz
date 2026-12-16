"""Tests for scripts/draft-socials.py and .github/workflows/draft-socials.yml.

Run: npm run test:py. Nothing here touches the network or runs the workflow.
"""

import importlib.util
import io
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
WORKFLOW = REPO / ".github" / "workflows" / "draft-socials.yml"

_spec = importlib.util.spec_from_file_location("draft_socials", HERE / "draft-socials.py")
ds = importlib.util.module_from_spec(_spec)
sys.modules["draft_socials"] = ds
_spec.loader.exec_module(ds)

TRANSCRIPT = """---
title: Test
episode: 9
guest: "Test Guest"
guest_org: "Test Org"
guest_links:
  - "farcaster: @tester.eth"
  - "x: @tester_x"
  - "https://example.com/tester"
---

## Transcript

00:00:01 Zaal: hello
"""

VALID_SLUGS = [
    "2026-05-12-eriks-jonathan-fotocaster",
    "undated-deepa-grantorb",
    "a",
    "x" * ds.MAX_SLUG_LEN,
]

BAD_SLUGS = {
    "empty": "",
    "parent dir": "..",
    "traversal": "../../etc/passwd",
    "nested traversal": "ok/../../secret",
    "absolute posix": "/etc/passwd",
    "absolute windows": "C:\\Windows\\win",
    "backslash": "a\\b",
    "slash": "content/transcripts/ep",
    "md suffix": "ep.md",
    "dot": "a.b",
    "uppercase": "Ep-One",
    "space": "ep one",
    "shell metachar": 'ep"; rm -rf x; "',
    "command substitution": "$(id)",
    "backtick": "`id`",
    "newline": "good\nevil",
    "trailing newline": "good\n",
    "leading hyphen": "-ep",
    "trailing hyphen": "ep-",
    "double hyphen": "ep--one",
    "null byte": "ep\x00",
    "unicode": "ep-\u00e9",
    "too long": "x" * (ds.MAX_SLUG_LEN + 1),
    "glob": "ep-*",
}


class ValidateSlugTest(unittest.TestCase):
    def test_valid_slugs_pass_unchanged(self):
        for slug in VALID_SLUGS:
            with self.subTest(slug=slug):
                self.assertEqual(ds.validate_slug(slug), slug)

    def test_every_real_transcript_slug_is_valid(self):
        slugs = [p.stem for p in (REPO / "content" / "transcripts").glob("*.md")]
        self.assertTrue(slugs)
        for slug in slugs:
            with self.subTest(slug=slug):
                ds.validate_slug(slug)

    def test_bad_slugs_are_rejected(self):
        for name, slug in BAD_SLUGS.items():
            with self.subTest(name):
                with self.assertRaises(ds.InputError):
                    ds.validate_slug(slug)

    def test_non_string_is_rejected(self):
        for value in (None, 5, ["ep"]):
            with self.subTest(value=value):
                with self.assertRaises(ds.InputError):
                    ds.validate_slug(value)

    def test_error_message_is_clear(self):
        with self.assertRaises(ds.InputError) as ctx:
            ds.validate_slug("../x")
        self.assertIn("invalid slug", str(ctx.exception))
        self.assertIn("lowercase letters, digits and single hyphens", str(ctx.exception))
        with self.assertRaises(ds.InputError) as ctx:
            ds.validate_slug("x" * 101)
        self.assertIn("limit is 100", str(ctx.exception))


class PathConfinementTest(unittest.TestCase):
    def test_paths_stay_inside_their_directories(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            tdir, sdir = root / "transcripts", root / "socials"
            self.assertEqual(ds.transcript_path("ep-1", tdir), tdir / "ep-1.md")
            self.assertEqual(ds.socials_path("ep-1", sdir), sdir / "ep-1.md")

    def test_bad_slugs_never_become_paths(self):
        for name, slug in BAD_SLUGS.items():
            with self.subTest(name):
                with self.assertRaises(ds.InputError):
                    ds.transcript_path(slug)
                with self.assertRaises(ds.InputError):
                    ds.socials_path(slug)

    def test_symlinked_transcript_outside_dir_is_rejected(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            tdir = root / "transcripts"
            tdir.mkdir()
            outside = root / "outside.md"
            outside.write_text(TRANSCRIPT)
            try:
                (tdir / "ep-1.md").symlink_to(outside)
            except (OSError, NotImplementedError):
                self.skipTest("symlinks not available")
            with self.assertRaises(ds.InputError):
                ds.transcript_path("ep-1", tdir)


class HandleAndFieldTest(unittest.TestCase):
    def test_platform_allowlist(self):
        self.assertEqual(ds.parse_handles(["farcaster: @a"], "farcaster"), ["@a"])
        self.assertEqual(ds.parse_handles(["x: @a"], "x"), ["@a"])
        for platform in ("instagram", "X", "", "farcaster ", "x;id"):
            with self.subTest(platform=platform):
                with self.assertRaises(ds.InputError):
                    ds.parse_handles(["x: @a"], platform)

    def test_valid_handles_unchanged(self):
        links = ["farcaster: @rockopera.eth", "x: @gigi_gw_", "x: @SRChappell", "x: @a-b"]
        self.assertEqual(ds.parse_handles(links, "farcaster"), ["@rockopera.eth"])
        self.assertEqual(ds.parse_handles(links, "x"), ["@gigi_gw_", "@SRChappell", "@a-b"])

    def test_non_handle_values_are_still_skipped(self):
        links = ["x: https://x.com/someone", "https://example.com", "farcaster: someone"]
        self.assertEqual(ds.parse_handles(links, "x"), [])
        self.assertEqual(ds.parse_handles(links, "farcaster"), [])

    def test_malformed_handles_are_rejected(self):
        for handle in ("@", "@a b", "@a&text=spam", "@a/b", "@" + "a" * 65, "@.lead", "@a\"b"):
            with self.subTest(handle=handle):
                with self.assertRaises(ds.InputError) as ctx:
                    ds.parse_handles([f"x: {handle}"], "x")
                self.assertIn("invalid x handle", str(ctx.exception))

    def test_frontmatter_field_limits(self):
        base = {"guest": "G", "guest_org": "O", "guest_links": []}
        ds.build_drafts("ep", base)
        bad = {
            "long guest": {**base, "guest": "g" * (ds.MAX_FIELD_LEN + 1)},
            "control char guest": {**base, "guest": "G\x07"},
            "control char org": {**base, "guest_org": "O\x1b[31m"},
            "list guest": {**base, "guest": ["G"]},
            "string links": {**base, "guest_links": "x: @a"},
            "long link": {**base, "guest_links": ["x: @a" + " " * ds.MAX_FIELD_LEN]},
        }
        for name, fm in bad.items():
            with self.subTest(name):
                with self.assertRaises(ds.InputError):
                    ds.build_drafts("ep", fm)

    def test_inline_empty_links_still_allowed(self):
        drafts = ds.build_drafts("ep", {"guest": "G", "guest_links": "[]"})
        self.assertIn("Just watched G on @zaal", drafts["fc_text"])

    def test_build_drafts_rejects_bad_slug(self):
        with self.assertRaises(ds.InputError):
            ds.build_drafts("../ep", {"guest": "G"})


class BuildDraftsOutputTest(unittest.TestCase):
    def test_valid_input_output_is_unchanged(self):
        with tempfile.TemporaryDirectory() as t:
            path = Path(t) / "ep.md"
            path.write_bytes(TRANSCRIPT.encode())
            drafts = ds.build_drafts("2026-01-01-test", ds.read_frontmatter(path))
        self.assertEqual(drafts["url"], "https://bczyapz.com/ep/2026-01-01-test")
        self.assertEqual(
            drafts["fc_text"],
            "Just watched @tester.eth (Test Org) on @zaal's BCZ YapZ - "
            "great conversation, worth a watch:",
        )
        self.assertEqual(
            drafts["x_text"],
            "Just watched @tester_x (Test Org) on @bettercallzaal's BCZ YapZ - "
            "great conversation, worth a watch:",
        )
        self.assertTrue(drafts["fc_url"].startswith("https://farcaster.xyz/~/compose?text="))
        self.assertTrue(drafts["x_url"].startswith("https://x.com/intent/post?text="))


class MainCliTest(unittest.TestCase):
    def _run(self, slug, root):
        tdir, sdir = root / "transcripts", root / "socials"
        out, err = io.StringIO(), io.StringIO()
        with mock.patch.object(ds, "TRANSCRIPTS_DIR", tdir), \
                mock.patch.object(ds, "SOCIALS_DIR", sdir), \
                mock.patch.object(ds, "REPO", root), \
                mock.patch.object(sys, "argv", ["draft-socials.py", "--slug", slug]), \
                redirect_stdout(out), redirect_stderr(err):
            try:
                ds.main()
                code = 0
            except SystemExit as e:
                code = e.code
        return code, out.getvalue(), err.getvalue()

    def setUp(self):
        self._t = tempfile.TemporaryDirectory()
        self.root = Path(self._t.name)
        (self.root / "transcripts").mkdir()
        (self.root / "transcripts" / "ep-1.md").write_bytes(TRANSCRIPT.encode())

    def tearDown(self):
        self._t.cleanup()

    def test_valid_slug_writes_drafts(self):
        code, out, err = self._run("ep-1", self.root)
        self.assertEqual(code, 0, err)
        written = (self.root / "socials" / "ep-1.md").read_text(encoding="utf-8")
        self.assertIn("# Social drafts - ep-1", written)
        self.assertIn("wrote socials", out.replace("\\", "/"))

    def test_bad_slugs_exit_2_and_write_nothing(self):
        for name, slug in BAD_SLUGS.items():
            if "\x00" in slug:
                continue  # argv cannot carry a null byte; covered by validate_slug
            with self.subTest(name):
                code, _, err = self._run(slug, self.root)
                self.assertEqual(code, 2)
                self.assertIn("error: ", err)
                self.assertFalse((self.root / "socials").exists())

    def test_missing_transcript_exits_1(self):
        code, _, err = self._run("no-such-ep", self.root)
        self.assertEqual(code, 1)
        self.assertIn("not found", err)

    def test_bad_frontmatter_exits_2_and_writes_nothing(self):
        bad = TRANSCRIPT.replace('"x: @tester_x"', '"x: @tester x&text=spam"')
        (self.root / "transcripts" / "ep-2.md").write_bytes(bad.encode())
        code, _, err = self._run("ep-2", self.root)
        self.assertEqual(code, 2)
        self.assertIn("invalid x handle", err)
        self.assertFalse((self.root / "socials").exists())


def run_blocks(text):
    """Return the body of every `run:` block in a workflow file."""
    lines = text.splitlines()
    blocks = []
    i = 0
    while i < len(lines):
        m = re.match(r"^(\s*)(?:-\s+)?run:\s*(.*)$", lines[i])
        if not m:
            i += 1
            continue
        indent = len(m.group(1))
        rest = m.group(2).strip()
        if rest and rest[0] not in "|>":
            blocks.append(rest)
            i += 1
            continue
        body = []
        i += 1
        while i < len(lines):
            line = lines[i]
            if line.strip() and len(line) - len(line.lstrip()) <= indent:
                break
            body.append(line)
            i += 1
        blocks.append("\n".join(body))
    return blocks


class WorkflowTest(unittest.TestCase):
    def setUp(self):
        self.text = WORKFLOW.read_text(encoding="utf-8")
        self.blocks = run_blocks(self.text)

    def test_finds_run_blocks(self):
        self.assertGreaterEqual(len(self.blocks), 3)

    def test_no_expressions_inside_run_blocks(self):
        for block in self.blocks:
            self.assertNotIn("${{", block)

    def test_parser_catches_injection(self):
        bad = "steps:\n  - name: x\n    run: |\n      echo \"${{ inputs.slug }}\"\n"
        self.assertTrue(any("${{" in b for b in run_blocks(bad)))
        bad_inline = "steps:\n  - run: echo ${{ github.event.inputs.slug }}\n"
        self.assertTrue(any("${{" in b for b in run_blocks(bad_inline)))

    def test_slug_input_reaches_shell_only_through_env(self):
        self.assertIn("INPUT_SLUG: ${{ github.event.inputs.slug }}", self.text)
        self.assertIn("SLUGS: ${{ steps.find.outputs.slugs }}", self.text)

    def test_workflow_slug_rule_matches_python(self):
        self.assertIn("slug_re='%s'" % ds.SLUG_RE.pattern.replace("(?:", "("), self.text)
        self.assertIn('[ "${#1}" -le %d ]' % ds.MAX_SLUG_LEN, self.text)


@unittest.skipUnless(shutil.which("bash"), "bash not available")
class WorkflowValidatorShellTest(unittest.TestCase):
    """Run the workflow's own valid_slug function under bash, offline."""

    def setUp(self):
        text = WORKFLOW.read_text(encoding="utf-8")
        m = re.search(r"^\s*slug_re=.*?^\s*}\s*$", text, re.M | re.S)
        self.assertIsNotNone(m)
        self.func = "\n".join(line.strip() for line in m.group(0).splitlines())

    def _check(self, slugs):
        """Return {slug: passed} using one bash process for all slugs."""
        env = dict(os.environ)
        for n, slug in enumerate(slugs):
            env[f"SLUG_{n}"] = slug
        script = self.func + "\n" + "".join(
            f'valid_slug "$SLUG_{n}" && echo "{n}=ok" || echo "{n}=bad"\n'
            for n in range(len(slugs))
        )
        # Full path: a bare "bash" can resolve to the WSL launcher on Windows.
        r = subprocess.run([shutil.which("bash"), "-c", script], env=env, capture_output=True,
                           text=True, timeout=60)
        results = dict(line.split("=") for line in r.stdout.split())
        self.assertEqual(len(results), len(slugs), r.stderr)
        return {slug: results[str(n)] == "ok" for n, slug in enumerate(slugs)}

    def test_valid(self):
        for slug, ok in self._check(VALID_SLUGS).items():
            with self.subTest(slug=slug):
                self.assertTrue(ok)

    def test_rejected(self):
        # env vars cannot carry a null byte; validate_slug covers that case
        cases = {k: v for k, v in BAD_SLUGS.items() if "\x00" not in v}
        results = self._check(list(cases.values()))
        for name, slug in cases.items():
            with self.subTest(name):
                self.assertFalse(results[slug])


if __name__ == "__main__":
    unittest.main()
