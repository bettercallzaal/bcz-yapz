#!/usr/bin/env python3
"""Draft Farcaster + X social posts for a BCZ YapZ episode.

Mirrors the on-site ShareButtons logic: parses guest_links, builds an
excited first-person share text with guests + host @-tagged, generates
the Farcaster compose URL + X intent URL. Writes a drafts file to
content/socials/<slug>.md and prints to stdout.

Usage:
  python3 scripts/draft-socials.py --slug 2026-05-12-eriks-jonathan-fotocaster
"""
from __future__ import annotations

import argparse
import re
import sys
import urllib.parse
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TRANSCRIPTS_DIR = REPO / "content" / "transcripts"
SOCIALS_DIR = REPO / "content" / "socials"
SITE_URL = "https://bczyapz.com"
HOST_FC = "@zaal"
HOST_X = "@bettercallzaal"

# Episode slugs are the transcript filename without .md: lowercase letters,
# digits and single hyphens (e.g. 2026-05-12-eriks-jonathan-fotocaster,
# undated-deepa-grantorb). Anything else is rejected before it touches a path.
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
MAX_SLUG_LEN = 100
# Platforms the drafts are written for. parse_handles refuses anything else.
PLATFORMS = ("farcaster", "x")
# Farcaster usernames and X handles: letters, digits, underscore, dot, hyphen.
HANDLE_RE = re.compile(r"^@[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$")
MAX_FIELD_LEN = 200


class InputError(ValueError):
    """A slug, handle or frontmatter value failed validation."""


def validate_slug(slug: object) -> str:
    """Return slug if it is a safe episode slug, else raise InputError."""
    if not isinstance(slug, str) or not slug:
        raise InputError("slug is empty; pass the transcript filename without .md")
    if len(slug) > MAX_SLUG_LEN:
        raise InputError(f"slug is {len(slug)} characters; the limit is {MAX_SLUG_LEN}")
    if not SLUG_RE.fullmatch(slug):  # fullmatch: '$' alone lets 'ep\n' through
        raise InputError(
            f"invalid slug {slug!r}: use lowercase letters, digits and single hyphens "
            "only (no paths, dots, slashes, spaces or .md suffix)"
        )
    return slug


def _inside(child: Path, parent: Path) -> bool:
    try:
        child.resolve().relative_to(parent.resolve())
    except ValueError:
        return False
    return True


def _is_symlink(path: Path) -> bool:
    """Single seam for symlink checks, so tests can patch this module only."""
    return path.is_symlink()


def check_root(root: Path, repo: Path | None = None) -> Path:
    """Refuse a content folder that is, or sits under, a symlink inside the
    repo, or that resolves outside the repo. Returns root unchanged."""
    repo = REPO if repo is None else repo
    try:
        rel = root.relative_to(repo)
    except ValueError:
        raise InputError(f"{root} is not inside the repo {repo}") from None
    cur = repo
    for part in rel.parts:
        cur = cur / part
        if _is_symlink(cur):
            raise InputError(f"{cur} is a symlink; content folders must be real directories")
    if not _inside(root, repo):
        raise InputError(f"{root} resolves outside the repo {repo}")
    return root


def _confined_file(root: Path, slug: str, repo: Path | None) -> Path:
    validate_slug(slug)
    check_root(root, repo)
    path = root / f"{slug}.md"
    if _is_symlink(path):
        raise InputError(f"{path} is a symlink; refusing to follow it")
    if not _inside(path, root):
        raise InputError(f"slug {slug!r} resolves outside {root}")
    return path


def transcript_path(slug: str, transcripts_dir: Path | None = None,
                    repo: Path | None = None) -> Path:
    """Path of the transcript for a validated slug, confined to transcripts_dir."""
    return _confined_file(TRANSCRIPTS_DIR if transcripts_dir is None else transcripts_dir,
                          slug, repo)


def socials_path(slug: str, socials_dir: Path | None = None,
                 repo: Path | None = None) -> Path:
    """Path of the drafts file for a validated slug, confined to socials_dir."""
    return _confined_file(SOCIALS_DIR if socials_dir is None else socials_dir, slug, repo)


def _check_field(name: str, value: object) -> str:
    if not isinstance(value, str):
        raise InputError(f"frontmatter {name} must be a single line of text")
    if len(value) > MAX_FIELD_LEN:
        raise InputError(
            f"frontmatter {name} is {len(value)} characters; the limit is {MAX_FIELD_LEN}"
        )
    if any(ord(c) < 32 or ord(c) == 127 for c in value):
        raise InputError(f"frontmatter {name} contains control characters")
    return value


def read_frontmatter(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n", text, re.DOTALL)
    if not m:
        raise SystemExit(f"no frontmatter in {path}")
    raw = m.group(1)
    fm: dict = {"guest_links": []}
    current_list_key: str | None = None
    for line in raw.splitlines():
        if re.match(r"^  - ", line) and current_list_key:
            val = line[4:].strip()
            if val.startswith('"') or val.startswith("'"):
                val = val.strip("\"'")
            fm.setdefault(current_list_key, []).append(val)
            continue
        if re.match(r"^[a-z_]+:\s*$", line):
            current_list_key = line.split(":")[0]
            fm[current_list_key] = []
            continue
        m2 = re.match(r"^([a-z_]+):\s*(.+)$", line)
        if m2:
            current_list_key = None
            k, v = m2.group(1), m2.group(2).strip()
            v = v.strip("\"'")
            fm[k] = v
    return fm


def parse_handles(links: list[str], platform: str) -> list[str]:
    if platform not in PLATFORMS:
        raise InputError(f"unknown platform {platform!r}; expected one of {', '.join(PLATFORMS)}")
    out: list[str] = []
    for link in links:
        _check_field("guest_links entry", link)
        m = re.match(r"^\s*(\w+)\s*:\s*(.+)$", link)
        if not m:
            continue
        if m.group(1).lower() != platform:
            continue
        h = m.group(2).strip()
        if h.startswith("@") and not HANDLE_RE.fullmatch(h):
            raise InputError(
                f"invalid {platform} handle {h!r} in guest_links: expected @ followed by "
                "up to 64 letters, digits, underscores, dots or hyphens"
            )
        if h.startswith("@") and h not in out:
            out.append(h)
    return out


def join_handles(handles: list[str], fallback: str) -> str:
    if not handles:
        return fallback
    if len(handles) == 1:
        return handles[0]
    if len(handles) == 2:
        return f"{handles[0]} and {handles[1]}"
    return ", ".join(handles[:-1]) + f", and {handles[-1]}"


def build_drafts(slug: str, fm: dict) -> dict:
    validate_slug(slug)
    guest = _check_field("guest", fm.get("guest", ""))
    org = _check_field("guest_org", fm.get("guest_org", ""))
    org_suffix = f" ({org})" if org else ""
    links = fm.get("guest_links", []) or []
    if links == "[]":  # inline empty list, e.g. `guest_links: []`
        links = []
    if not isinstance(links, list):
        raise InputError("frontmatter guest_links must be a list")
    fc_guests = join_handles(parse_handles(links, "farcaster"), guest)
    x_guests = join_handles(parse_handles(links, "x"), guest)

    url = f"{SITE_URL}/ep/{slug}"
    fc_text = (
        f"Just watched {fc_guests}{org_suffix} on {HOST_FC}'s BCZ YapZ - "
        f"great conversation, worth a watch:"
    )
    x_text = (
        f"Just watched {x_guests}{org_suffix} on {HOST_X}'s BCZ YapZ - "
        f"great conversation, worth a watch:"
    )

    fc_url = (
        f"https://farcaster.xyz/~/compose?text={urllib.parse.quote(fc_text)}"
        f"&embeds[]={urllib.parse.quote(url)}"
    )
    x_url = (
        f"https://x.com/intent/post?text={urllib.parse.quote(x_text)}"
        f"&url={urllib.parse.quote(url)}"
    )

    return {
        "url": url,
        "fc_text": fc_text,
        "x_text": x_text,
        "fc_url": fc_url,
        "x_url": x_url,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--slug", required=True, help="transcript filename without .md")
    args = ap.parse_args()

    try:
        path = transcript_path(args.slug, TRANSCRIPTS_DIR, REPO)
        if not path.is_file():
            print(f"error: {path} not found", file=sys.stderr)
            sys.exit(1)
        fm = read_frontmatter(path)
        drafts = build_drafts(args.slug, fm)
        out_path = socials_path(args.slug, SOCIALS_DIR, REPO)
    except InputError as e:
        print(f"error: {e}", file=sys.stderr)
        sys.exit(2)

    out = f"""# Social drafts - {args.slug}

Generated by scripts/draft-socials.py. Edit before posting.

## Farcaster

{drafts['fc_text']}

{drafts['url']}

One-click compose:
{drafts['fc_url']}

## X

{drafts['x_text']}

{drafts['url']}

One-click compose:
{drafts['x_url']}
"""

    SOCIALS_DIR.mkdir(parents=True, exist_ok=True)
    try:
        out_path = socials_path(args.slug, SOCIALS_DIR, REPO)  # recheck after mkdir
    except InputError as e:
        print(f"error: {e}", file=sys.stderr)
        sys.exit(2)
    out_path.write_text(out, encoding="utf-8")
    print(f"wrote {out_path.relative_to(REPO)}")
    print()
    print(out)


if __name__ == "__main__":
    main()
