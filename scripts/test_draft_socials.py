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
from pathlib import Path, PureWindowsPath
from unittest import mock

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
WORKFLOW = REPO / ".github" / "workflows" / "draft-socials.yml"


def _is_wsl_launcher(path) -> bool:
    p = str(path).lower().replace("/", "\\")
    return "\\windows\\system32\\" in p or "\\windowsapps\\" in p


def find_bash(windows=None, which=shutil.which, is_file=os.path.isfile,
              realpath=os.path.realpath):
    """A real POSIX bash, or None. On Windows a bare "bash" is often the WSL
    launcher (System32 or WindowsApps), which cannot run these scripts, so look
    for Git Bash next to git.exe first and never return the launcher.

    Platform and lookups are parameters so tests can exercise the Windows
    branch on any OS without patching os.name or pathlib globally."""
    if windows is None:
        windows = os.name == "nt"
    if not windows:
        return which("bash")
    candidates = []
    git = which("git")
    if git:
        for up in list(PureWindowsPath(realpath(git)).parents)[:3]:
            candidates += [up / "bin" / "bash.exe", up / "usr" / "bin" / "bash.exe"]
    found = which("bash")
    if found:
        candidates.append(PureWindowsPath(found))
    for c in candidates:
        if is_file(str(c)) and not _is_wsl_launcher(c):
            return str(c)
    return None


BASH = find_bash()
NO_BASH = "no POSIX bash found (on Windows only the WSL launcher, which is not used)"


def can_symlink(tmp: Path) -> bool:
    probe = tmp / "_probe_link"
    try:
        probe.symlink_to(tmp)
    except (OSError, NotImplementedError):
        return False
    probe.unlink()
    return True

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
            self.assertEqual(ds.transcript_path("ep-1", tdir, root), tdir / "ep-1.md")
            self.assertEqual(ds.socials_path("ep-1", sdir, root), sdir / "ep-1.md")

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
                ds.transcript_path("ep-1", tdir, root)

    # Finding 4: the content folders themselves must not be symlinks or sit
    # outside the repo. The mocked variants run everywhere; the real-symlink
    # variants run where the OS allows symlinks.
    def _mock_symlink(self, target):
        real = ds._is_symlink
        return mock.patch.object(ds, "_is_symlink", lambda p: p == target or real(p))

    def test_symlinked_root_is_rejected_mocked(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            content = root / "content"
            tdir, sdir = content / "transcripts", content / "socials"
            tdir.mkdir(parents=True)
            for link in (content, tdir, sdir):
                with self.subTest(link=link.name), self._mock_symlink(link):
                    with self.assertRaises(ds.InputError) as ctx:
                        ds.transcript_path("ep-1", tdir, root) if link != sdir \
                            else ds.socials_path("ep-1", sdir, root)
                    self.assertIn("is a symlink", str(ctx.exception))

    def test_symlinked_file_is_rejected_mocked(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            tdir, sdir = root / "transcripts", root / "socials"
            tdir.mkdir()
            for d, fn in ((tdir, ds.transcript_path), (sdir, ds.socials_path)):
                with self.subTest(d.name), self._mock_symlink(d / "ep-1.md"):
                    with self.assertRaises(ds.InputError):
                        fn("ep-1", d, root)

    def test_root_outside_repo_is_rejected(self):
        with tempfile.TemporaryDirectory() as t, tempfile.TemporaryDirectory() as other:
            with self.assertRaises(ds.InputError):
                ds.transcript_path("ep-1", Path(other) / "transcripts", Path(t))
            with self.assertRaises(ds.InputError):
                ds.socials_path("ep-1", Path(t) / ".." / "escape", Path(t))

    def test_default_roots_are_the_repo_folders(self):
        self.assertEqual(ds.transcript_path("ep-1"), ds.TRANSCRIPTS_DIR / "ep-1.md")
        self.assertEqual(ds.socials_path("ep-1"), ds.SOCIALS_DIR / "ep-1.md")

    def test_symlinked_root_is_rejected_real(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            if not can_symlink(root):
                self.skipTest("symlinks not available")
            elsewhere = root / "elsewhere"
            elsewhere.mkdir()
            (elsewhere / "ep-1.md").write_text(TRANSCRIPT)
            (root / "content").mkdir()
            tdir = root / "content" / "transcripts"
            tdir.symlink_to(elsewhere, target_is_directory=True)
            with self.assertRaises(ds.InputError):
                ds.transcript_path("ep-1", tdir, root)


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

    def test_symlinked_transcripts_root_exits_2(self):
        tdir = self.root / "transcripts"
        real = ds._is_symlink
        with mock.patch.object(ds, "_is_symlink", lambda p: p == tdir or real(p)):
            code, _, err = self._run("ep-1", self.root)
        self.assertEqual(code, 2)
        self.assertIn("is a symlink", err)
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


@unittest.skipUnless(BASH, NO_BASH)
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
        r = subprocess.run([BASH, "-c", script], env=env, capture_output=True,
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


def step_script(text, name):
    """The run: body of the workflow step with this name, dedented."""
    lines = text.splitlines()
    start = next(i for i, l in enumerate(lines) if l.strip() == f"- name: {name}")
    for j in range(start + 1, len(lines)):
        if re.match(r"^\s*- name:", lines[j]):
            break
        if re.match(r"^\s*run:\s*\|", lines[j]):
            indent = None
            body = []
            for line in lines[j + 1:]:
                if line.strip():
                    cur = len(line) - len(line.lstrip())
                    if indent is None:
                        indent = cur
                    if cur < indent:
                        break
                body.append(line[indent:] if line.strip() else "")
            return "\n".join(body) + "\n"
    raise AssertionError(f"no run block for step {name!r}")


FIND = "Find published episodes missing social drafts"
GENERATE = "Generate social drafts"


class WorkflowStaticTest(unittest.TestCase):
    def setUp(self):
        self.text = WORKFLOW.read_text(encoding="utf-8")

    def test_generate_stages_only_named_drafts(self):
        # Re-review 1: no glob, no mv; copy only the per-slug draft path.
        body = step_script(self.text, GENERATE)
        self.assertNotRegex(body, r"/\*|\*\.md")  # no file globs
        # The only mv is the in-stage rename; nothing is moved out of content/.
        self.assertNotRegex(body, r"\bmv\b[^\n]*content/")
        self.assertEqual(len(re.findall(r"\bmv\b", body)), 1)
        self.assertIn('cp -- "$src" "$part"', body)
        self.assertIn('mv -f -- "$part" "$stage/$slug.md"', body)
        self.assertNotIn("mkdir -p _socials_out", self.text)

    def test_collection_failures_are_not_suppressed(self):
        # Re-review 2
        body = step_script(self.text, GENERATE)
        self.assertNotIn("|| true", body)
        self.assertNotIn("2>/dev/null", body)

    def test_upload_and_summary_need_the_fresh_stage(self):
        self.assertEqual(self.text.count("steps.generate.outputs.staged == 'true'"), 2)

    def test_no_command_substitution_for_slug(self):
        # Finding 5: $(basename ...) strips trailing newlines.
        self.assertNotIn("$(basename", step_script(self.text, FIND))

    def test_raw_filename_never_logged(self):
        # Finding 3: the only filename logged before validation is %q-escaped.
        body = step_script(self.text, FIND)
        for line in body.splitlines():
            if "echo" in line and ("$f" in line or "$name" in line):
                self.assertIn("printf '%q'", line)

    def test_symlink_checked_before_read(self):
        # Finding 2
        body = step_script(self.text, FIND)
        self.assertLess(body.index('[ -L "$f" ] || [ ! -f "$f" ]'), body.index("grep -q"))
        self.assertIn("[ -L content/transcripts ]", body)


@unittest.skipUnless(BASH, NO_BASH)
class WorkflowStepShellTest(unittest.TestCase):
    """Run the workflow's own step scripts under bash in a temp dir. Offline:
    python3 is replaced by a shim, nothing is posted, the workflow is not run."""

    def setUp(self):
        self.text = WORKFLOW.read_text(encoding="utf-8")
        self._t = tempfile.TemporaryDirectory()
        self.dir = Path(self._t.name)
        self.tdir = self.dir / "content" / "transcripts"
        self.tdir.mkdir(parents=True)

    def tearDown(self):
        self._t.cleanup()

    def _bash(self, name, env_extra):
        env = dict(os.environ)
        env.update({"GITHUB_OUTPUT": "gh_output", "INPUT_SLUG": "", **env_extra})
        r = subprocess.run([BASH, "-c", step_script(self.text, name)], cwd=self.dir,
                           env=env, capture_output=True, text=True, timeout=60)
        out = self.dir / "gh_output"
        return r, out.read_text() if out.exists() else ""

    def _make(self, name, published=True):
        body = TRANSCRIPT.replace("episode: 9\n", "episode: 9\nyoutube_url: u\n") \
            if published else TRANSCRIPT
        path = self.tdir / name
        try:
            path.write_bytes(body.encode())
        except (OSError, ValueError):
            self.skipTest(f"filesystem cannot create {name!r}")
        return path

    # Find step
    def test_scan_lists_published_valid_slugs(self):
        self._make("ep-a.md")
        self._make("ep-b.md", published=False)
        r, out = self._bash(FIND, {})
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(out.strip(), "slugs= ep-a")

    def test_input_slug_valid(self):
        self._make("ep-a.md")
        r, out = self._bash(FIND, {"INPUT_SLUG": "ep-a"})
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(out.strip(), "slugs=ep-a")

    def test_input_slug_invalid_or_missing(self):
        for slug in ("../x", "ep-a\n", "nope"):
            with self.subTest(slug=slug):
                r, out = self._bash(FIND, {"INPUT_SLUG": slug})
                self.assertEqual(r.returncode, 1)
                self.assertIn("::error::", r.stdout)
                self.assertEqual(out, "")

    def test_invalid_filename_is_escaped_in_log(self):
        # Finding 3
        self._make("Bad Name.md")
        r, out = self._bash(FIND, {})
        self.assertEqual(r.returncode, 1)
        self.assertIn("Bad\\ Name.md", r.stdout)
        self.assertEqual(out, "")

    def test_multiline_filename_cannot_inject_log_lines(self):
        # Finding 3
        self._make("x\n::warning::injected.md")
        r, _ = self._bash(FIND, {})
        self.assertEqual(r.returncode, 1)
        self.assertFalse(any(l.startswith("::warning::") for l in r.stdout.splitlines()))

    def test_trailing_newline_filename_is_rejected(self):
        # Finding 5
        self._make("ep-a\n.md")
        r, out = self._bash(FIND, {})
        self.assertEqual(r.returncode, 1, r.stdout)
        self.assertEqual(out, "")

    def _find_with_entry(self, entry):
        """Run the Find step with the glob replaced by one given path, so names
        the local filesystem cannot hold (newlines on Windows) are still fed
        through the step's own validation and logging lines."""
        body = step_script(self.text, FIND)
        loop = "for f in content/transcripts/*.md; do"
        exists = '[ -e "$f" ] || [ -L "$f" ] || continue'
        self.assertIn(loop, body)
        self.assertIn(exists, body)
        body = body.replace(loop, 'for f in "$FAKE_ENTRY"; do').replace(exists, ":")
        env = dict(os.environ, GITHUB_OUTPUT="gh_output", INPUT_SLUG="", FAKE_ENTRY=entry)
        r = subprocess.run([BASH, "-c", body], cwd=self.dir, env=env,
                           capture_output=True, text=True, timeout=60)
        out = self.dir / "gh_output"
        return r, out.read_text() if out.exists() else ""

    def test_trailing_newline_name_rejected_via_step_logic(self):
        # Finding 5, runs on every OS
        r, out = self._find_with_entry("content/transcripts/ep-a\n.md")
        self.assertEqual(r.returncode, 1, r.stdout)
        self.assertIn("not a valid episode slug", r.stdout)
        self.assertEqual(out, "")

    def test_multiline_name_escaped_via_step_logic(self):
        # Finding 3, runs on every OS
        r, out = self._find_with_entry("content/transcripts/x\n::warning::injected.md")
        self.assertEqual(r.returncode, 1)
        lines = r.stdout.splitlines()
        self.assertEqual(len(lines), 1, r.stdout)
        self.assertTrue(lines[0].startswith("::error::"))
        self.assertIn("$'x\\n::warning::injected.md'", lines[0])
        self.assertEqual(out, "")

    def _symlink_or_skip(self, link, target, is_dir=False):
        if not can_symlink(self.dir):
            self.skipTest("symlinks not available")
        link.symlink_to(target, target_is_directory=is_dir)

    def test_symlinked_transcript_is_refused(self):
        # Finding 2: scan mode and input mode
        secret = self.dir / "secret.md"
        secret.write_text(TRANSCRIPT.replace("episode: 9\n", "episode: 9\nyoutube_url: u\n"))
        self._symlink_or_skip(self.tdir / "ep-a.md", secret)
        for env in ({}, {"INPUT_SLUG": "ep-a"}):
            with self.subTest(env=env):
                r, out = self._bash(FIND, env)
                self.assertEqual(r.returncode, 1, r.stdout)
                self.assertIn("symlink", r.stdout)
                self.assertEqual(out, "")

    def test_symlinked_transcripts_dir_is_refused(self):
        # Finding 2
        self.tdir.rmdir()
        other = self.dir / "other"
        other.mkdir()
        self._symlink_or_skip(self.tdir, other, is_dir=True)
        r, out = self._bash(FIND, {})
        self.assertEqual(r.returncode, 1, r.stdout)
        self.assertEqual(out, "")

    # Generate step. python3 is a shim: it records each call and writes,
    # skips, or symlinks the draft depending on SHIM_* env vars.
    SHIM = (
        "#!/bin/sh\n"
        'echo "$3" >> calls.log\n'
        '[ "$3" = "$SHIM_FAIL" ] && exit 1\n'
        '[ "$3" = "$SHIM_SKIP" ] && exit 0\n'
        "mkdir -p content/socials\n"
        'if [ "$3" = "$SHIM_LINK" ]; then ln -s ../../secret.txt "content/socials/$3.md"; exit 0; fi\n'
        'echo "draft $3" > "content/socials/$3.md"\n'
    )

    def _generate(self, slugs, **shim):
        bindir = self.dir / "bin"
        bindir.mkdir(exist_ok=True)
        (bindir / "python3").write_bytes(self.SHIM.encode())
        (bindir / "python3").chmod(0o755)
        script = (f'export PATH="$(cygpath -u "{bindir}" 2>/dev/null || echo "{bindir}"):$PATH"\n'
                  + step_script(self.text, GENERATE))
        env = dict(os.environ, SLUGS=slugs, GITHUB_OUTPUT="gh_output",
                   SHIM_FAIL="", SHIM_SKIP="", SHIM_LINK="")
        env.update({f"SHIM_{k.upper()}": v for k, v in shim.items()})
        r = subprocess.run([BASH, "-c", script], cwd=self.dir, env=env,
                           capture_output=True, text=True, timeout=60)
        calls = self.dir / "calls.log"
        out = self.dir / "gh_output"
        return (r, calls.read_text().split() if calls.exists() else [],
                out.read_text() if out.exists() else "")

    def _staged(self):
        stage = self.dir / "_socials_out"
        return sorted(p.name for p in stage.iterdir()) if stage.is_dir() else None

    def test_drafts_are_staged_for_artifact(self):
        r, calls, out = self._generate(" ep-a ep-b")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(calls, ["ep-a", "ep-b"])
        self.assertEqual(self._staged(), ["ep-a.md", "ep-b.md"])
        self.assertEqual((self.dir / "_socials_out" / "ep-a.md").read_text().strip(), "draft ep-a")
        self.assertIn("staged=true", out)

    def test_copy_not_move(self):
        self._generate(" ep-a")
        self.assertTrue((self.dir / "content" / "socials" / "ep-a.md").is_file())

    def test_unrelated_drafts_are_not_staged(self):
        # Re-review 1: an old or planted file in content/socials stays out.
        socials = self.dir / "content" / "socials"
        socials.mkdir(parents=True)
        (socials / "planted.md").write_text("not from this run")
        r, _, _ = self._generate(" ep-a")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(self._staged(), ["ep-a.md"])
        self.assertTrue((socials / "planted.md").exists())

    def test_failed_slug_is_not_staged_and_fails_step(self):
        r, calls, _ = self._generate(" ep-a ep-b", fail="ep-b")
        self.assertEqual(r.returncode, 1)
        self.assertEqual(calls, ["ep-a", "ep-b"])
        self.assertIn("::error::Social drafts failed for: ep-b", r.stdout)
        self.assertEqual(self._staged(), ["ep-a.md"])

    def test_failed_slug_leftover_draft_is_not_read(self):
        # Re-review 1: a draft file present for a slug whose script failed is
        # never staged.
        socials = self.dir / "content" / "socials"
        socials.mkdir(parents=True)
        (socials / "ep-b.md").write_text("stale")
        r, _, _ = self._generate(" ep-a ep-b", fail="ep-b")
        self.assertEqual(r.returncode, 1)
        self.assertEqual(self._staged(), ["ep-a.md"])

    def test_missing_expected_draft_fails_step(self):
        # Re-review 2: script exits 0 but the draft is not there.
        r, _, _ = self._generate(" ep-a ep-b", skip="ep-b")
        self.assertEqual(r.returncode, 1)
        self.assertIn("::error::Expected draft content/socials/ep-b.md is missing", r.stdout)
        self.assertIn("failed for: ep-b", r.stdout)
        self.assertEqual(self._staged(), ["ep-a.md"])

    def test_partial_copy_is_never_staged(self):
        # Final review: a cp that writes partial data and exits 1 must not
        # leave a <slug>.md for Upload or Summary to pick up.
        bindir = self.dir / "bin"
        bindir.mkdir()
        cp = bindir / "cp"
        cp.write_bytes((
            "#!/bin/sh\n"
            'for a in "$@"; do last="$a"; done\n'
            'printf partial > "$last"\n'
            "exit 1\n"
        ).encode())
        cp.chmod(0o755)
        r, calls, _ = self._generate(" ep-a")
        self.assertEqual(calls, ["ep-a"])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("::error::Could not stage content/socials/ep-a.md", r.stdout)
        self.assertIn("failed for: ep-a", r.stdout)
        # Nothing matches the upload glob _socials_out/*.md, and no partial remains.
        self.assertEqual(self._staged(), [])
        self.assertEqual(list((self.dir / "_socials_out").glob("*.md")), [])
        _, summary = self._summary()
        self.assertNotIn("###", summary)
        self.assertNotIn("partial", summary)

    def test_invalid_slugs_never_reach_the_script(self):
        r, calls, _ = self._generate(" ep-a ../x a* Bad")
        self.assertEqual(r.returncode, 1)
        self.assertEqual(calls, ["ep-a"])
        self.assertEqual(self._staged(), ["ep-a.md"])
        self.assertIn("Skipping invalid slug", r.stdout)

    def test_existing_stage_dir_is_refused(self):
        stage = self.dir / "_socials_out"
        stage.mkdir()
        (stage / "planted.md").write_text("x")
        r, calls, out = self._generate(" ep-a")
        self.assertEqual(r.returncode, 1)
        self.assertIn("already exists", r.stdout)
        self.assertEqual(calls, [])
        self.assertEqual(self._staged(), ["planted.md"])
        self.assertNotIn("staged=true", out)

    def test_symlinked_draft_is_not_staged(self):
        if not can_symlink(self.dir):
            self.skipTest("symlinks not available")
        (self.dir / "secret.txt").write_text("secret")
        r, _, _ = self._generate(" ep-a ep-b", link="ep-b")
        self.assertEqual(r.returncode, 1)
        self.assertIn("not a regular file", r.stdout)
        self.assertEqual(self._staged(), ["ep-a.md"])

    def test_symlinked_socials_dir_is_not_staged(self):
        if not can_symlink(self.dir):
            self.skipTest("symlinks not available")
        elsewhere = self.dir / "elsewhere"
        elsewhere.mkdir()
        (self.dir / "content" / "socials").symlink_to(elsewhere, target_is_directory=True)
        r, _, _ = self._generate(" ep-a")
        self.assertEqual(r.returncode, 1)
        self.assertEqual(self._staged(), [])

    # Summary step
    def _summary(self):
        env = dict(os.environ, GITHUB_STEP_SUMMARY="summary.md")
        r = subprocess.run([BASH, "-c", step_script(self.text, "Summary")], cwd=self.dir,
                           env=env, capture_output=True, text=True, timeout=60)
        p = self.dir / "summary.md"
        return r, p.read_text() if p.exists() else ""

    def test_summary_lists_staged_drafts(self):
        self._generate(" ep-a")
        r, summary = self._summary()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("### ep-a", summary)
        self.assertIn("draft ep-a", summary)

    def test_summary_skips_symlinks(self):
        if not can_symlink(self.dir):
            self.skipTest("symlinks not available")
        (self.dir / "secret.txt").write_text("secret")
        stage = self.dir / "_socials_out"
        stage.mkdir()
        (stage / "x.md").symlink_to(self.dir / "secret.txt")
        r, summary = self._summary()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertNotIn("secret", summary)


class FindBashTest(unittest.TestCase):
    # Finding 6
    def test_wsl_launcher_is_never_chosen(self):
        self.assertTrue(_is_wsl_launcher(Path("C:/Windows/System32/bash.exe")))
        self.assertTrue(_is_wsl_launcher(
            Path("C:/Users/u/AppData/Local/Microsoft/WindowsApps/bash.exe")))
        self.assertFalse(_is_wsl_launcher(Path("C:/Program Files/Git/usr/bin/bash.exe")))
        if BASH:
            self.assertFalse(_is_wsl_launcher(Path(BASH)))

    def test_windows_with_only_wsl_launcher_skips(self):
        launcher = r"C:\Windows\System32\bash.exe"
        got = find_bash(windows=True,
                        which=lambda n: launcher if n == "bash" else None,
                        is_file=lambda p: True, realpath=lambda p: p)
        self.assertIsNone(got)

    def test_windows_prefers_git_bash_next_to_git(self):
        git = r"C:\Program Files\Git\cmd\git.exe"
        launcher = r"C:\Windows\System32\bash.exe"
        want = r"C:\Program Files\Git\bin\bash.exe"
        got = find_bash(windows=True,
                        which=lambda n: {"git": git, "bash": launcher}.get(n),
                        is_file=lambda p: p == want, realpath=lambda p: p)
        self.assertEqual(got, want)

    def test_non_windows_uses_which(self):
        self.assertEqual(find_bash(windows=False, which=lambda n: "/usr/bin/" + n),
                         "/usr/bin/bash")
        self.assertIsNone(find_bash(windows=False, which=lambda n: None))

    def test_no_global_platform_patching(self):
        # Review finding: patching os.name makes pathlib build WindowsPath on Linux.
        src = Path(__file__).read_text(encoding="utf-8")
        # Built by concatenation so this test does not match its own text.
        self.assertNotIn("patch.object(" + "os,", src)
        self.assertNotIn("patch.object(" + "Path,", src)


if __name__ == "__main__":
    unittest.main()
