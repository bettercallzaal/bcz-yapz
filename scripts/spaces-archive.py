#!/usr/bin/env python3
"""Build a private index of Zaal's past X Spaces from his own X data archive.

Read only and offline. It reads an extracted X data archive (the folder that
holds data/), writes index.json and index.md to a folder OUTSIDE this repo,
and never copies, uploads, posts or signs in anywhere.

Sources it reads, all inside the archive Zaal downloads himself:
  data/spaces-metadata.js   one entry per Space: id, creator, hosts, speakers,
                            created and ended times, participant counts
  data/account.js           the archive owner's account id and @username
  data/spaces_media/        the Spaces audio files the account recorded

The archive gives speakers as user ids only. To show @usernames for other
people, pass --names with a CSV of user_id,username. Without it, ids stay ids.

Speaker names and voices are other people's data: the index stays private
(this repo is public, so the output folder may not be inside it).

Usage:
  python3 scripts/spaces-archive.py --archive ~/Downloads/twitter-archive \\
      --out ~/zao-private/spaces-library [--names names.csv]
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
from dataclasses import asdict, dataclass, field
from pathlib import Path

AUDIO_EXTS = {".mp3", ".m4a", ".aac", ".mp4", ".wav", ".ogg", ".opus"}
REPO_ROOT = Path(__file__).resolve().parent.parent


class ArchiveError(Exception):
    """The archive is missing a file or holds something this script cannot read."""


@dataclass
class Speaker:
    user_id: str
    username: str | None = None
    start: str | None = None
    end: str | None = None


@dataclass
class Space:
    id: str
    created_at: str | None
    ended_at: str | None
    creator_id: str | None
    host_ids: list[str] = field(default_factory=list)
    speakers: list[Speaker] = field(default_factory=list)
    total_participated: int | None = None
    audio_files: list[str] = field(default_factory=list)


def read_ytd(path: Path) -> list:
    """Parse an archive data file: 'window.YTD.<name>.part0 = [ ... ]'."""
    if not path.is_file():
        raise ArchiveError(f"missing {path}")
    text = path.read_text(encoding="utf-8-sig")
    body = text.strip()
    if body.startswith("window."):
        eq = body.find("=")
        if eq == -1:
            raise ArchiveError(f"{path.name}: 'window.' prefix with no '='")
        body = body[eq + 1 :].strip()
    try:
        data = json.loads(body.rstrip(";"))
    except json.JSONDecodeError as exc:
        raise ArchiveError(f"{path.name}: not valid JSON after the prefix ({exc})") from exc
    if not isinstance(data, list):
        raise ArchiveError(f"{path.name}: expected a list")
    return data


def unwrap(entry: object) -> dict:
    """Archive entries are often {'someKey': {...}}; return the inner dict."""
    if not isinstance(entry, dict):
        return {}
    if len(entry) == 1:
        inner = next(iter(entry.values()))
        if isinstance(inner, dict):
            return inner
    return entry


def _str(value: object) -> str | None:
    return None if value is None or value == "" else str(value)


def _int(value: object) -> int | None:
    try:
        return int(value)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return None


def parse_speaker(raw: object) -> Speaker | None:
    if isinstance(raw, (str, int)):
        return Speaker(user_id=str(raw))
    d = unwrap(raw)
    uid = _str(d.get("userId") or d.get("user_id") or d.get("id"))
    if uid is None:
        return None
    return Speaker(
        user_id=uid,
        start=_str(d.get("start") or d.get("startedAt")),
        end=_str(d.get("end") or d.get("endedAt")),
    )


def parse_spaces(entries: list) -> list[Space]:
    spaces: dict[str, Space] = {}
    for entry in entries:
        d = unwrap(entry)
        sid = _str(d.get("id"))
        if sid is None:
            continue
        speakers: list[Speaker] = []
        seen: set[str] = set()
        for raw in d.get("speakers") or []:
            sp = parse_speaker(raw)
            if sp and sp.user_id not in seen:
                seen.add(sp.user_id)
                speakers.append(sp)
        spaces[sid] = Space(
            id=sid,
            created_at=_str(d.get("createdAt")),
            ended_at=_str(d.get("endedAt")),
            creator_id=_str(d.get("creatorUserId")),
            host_ids=[str(h) for h in d.get("hostUserIds") or []],
            speakers=speakers,
            total_participated=_int(d.get("totalParticipated")),
        )
    return sorted(spaces.values(), key=lambda s: (s.created_at or "", s.id))


def read_owner(archive: Path) -> tuple[str | None, str | None]:
    path = archive / "data" / "account.js"
    if not path.is_file():
        return None, None
    for entry in read_ytd(path):
        d = unwrap(entry)
        if d.get("accountId"):
            return _str(d.get("accountId")), _str(d.get("username"))
    return None, None


def read_names(path: Path | None) -> dict[str, str]:
    if path is None:
        return {}
    names: dict[str, str] = {}
    with path.open(newline="", encoding="utf-8-sig") as fh:
        for row in csv.DictReader(fh):
            uid = (row.get("user_id") or "").strip()
            name = (row.get("username") or "").strip().lstrip("@")
            if uid and name:
                names[uid] = name
    return names


def attach_audio(spaces: list[Space], archive: Path) -> list[str]:
    """Match audio files to Spaces by the space id in the file name.

    Returns the audio files that matched no Space, so nothing is silently dropped.
    """
    media = archive / "data" / "spaces_media"
    if not media.is_dir():
        return []
    unmatched: list[str] = []
    for f in sorted(p for p in media.rglob("*") if p.is_file() and p.suffix.lower() in AUDIO_EXTS):
        rel = f.relative_to(archive).as_posix()
        hits = [s for s in spaces if s.id in f.name]
        if len(hits) == 1:
            hits[0].audio_files.append(rel)
        else:
            unmatched.append(rel)
    return unmatched


def is_inside(child: Path, parent: Path) -> bool:
    try:
        child.resolve().relative_to(parent.resolve())
        return True
    except ValueError:
        return False


def render_md(spaces: list[Space], owner: str | None, unmatched: list[str]) -> str:
    with_audio = sum(1 for s in spaces if s.audio_files)
    lines = [
        "# X Spaces library (private)",
        "",
        f"Archive owner: @{owner}" if owner else "Archive owner: unknown (no account.js)",
        f"Spaces: {len(spaces)}. With audio in the archive: {with_audio}. Without: {len(spaces) - with_audio}.",
        "",
        "| Date | Space id | Hosts | Speakers | Audio |",
        "| --- | --- | --- | --- | --- |",
    ]
    for s in spaces:
        who = ", ".join(f"@{sp.username}" if sp.username else sp.user_id for sp in s.speakers) or "-"
        hosts = ", ".join(s.host_ids) or "-"
        audio = ", ".join(s.audio_files) or "none"
        lines.append(f"| {(s.created_at or '-')[:10]} | {s.id} | {hosts} | {who} | {audio} |")
    if unmatched:
        lines += ["", "Audio files that matched no Space:", ""] + [f"- {u}" for u in unmatched]
    return "\n".join(lines) + "\n"


def build(archive: Path, out: Path, names_csv: Path | None = None) -> dict:
    if is_inside(out, REPO_ROOT):
        raise ArchiveError(
            f"--out {out} is inside this repo, which is public. Speaker data is private: "
            "write the library somewhere outside the repo."
        )
    spaces = parse_spaces(read_ytd(archive / "data" / "spaces-metadata.js"))
    owner_id, owner_name = read_owner(archive)
    names = read_names(names_csv)
    if owner_id and owner_name:
        names.setdefault(owner_id, owner_name)
    for s in spaces:
        for sp in s.speakers:
            sp.username = names.get(sp.user_id)
    unmatched = attach_audio(spaces, archive)
    index = {
        "owner": {"account_id": owner_id, "username": owner_name},
        "counts": {
            "spaces": len(spaces),
            "with_audio": sum(1 for s in spaces if s.audio_files),
            "unmatched_audio": len(unmatched),
        },
        "spaces": [asdict(s) for s in spaces],
        "unmatched_audio": unmatched,
    }
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")
    (out / "index.md").write_text(render_md(spaces, owner_name, unmatched), encoding="utf-8")
    return index


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--archive", required=True, type=Path, help="extracted X data archive folder (holds data/)")
    ap.add_argument("--out", required=True, type=Path, help="private output folder, outside this repo")
    ap.add_argument("--names", type=Path, default=None, help="optional CSV of user_id,username")
    args = ap.parse_args(argv)
    try:
        index = build(args.archive.expanduser(), args.out.expanduser(), args.names)
    except ArchiveError as exc:
        print(f"spaces-archive: {exc}", file=sys.stderr)
        return 1
    c = index["counts"]
    print(f"spaces {c['spaces']}, with audio {c['with_audio']}, unmatched audio files {c['unmatched_audio']}")
    print(f"wrote {args.out / 'index.json'} and index.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
