#!/usr/bin/env python3
"""Read content/transcripts and classify each episode file.

A file is timestamped when its body has at least one line that starts
with [HH:MM:SS], the same rule as src/lib/transcript.ts. The ## Transcript
heading is recorded, and a missing heading does not hide those lines.

Does not download captions, call a network API, or edit episode files.
Exit 0 when every file has a youtube_url and every file is either
timestamped or says "Transcript pending." Exit 1 when one does not. The
totals are printed and never fail, so a new episode does not break this.

    python3 scripts/catalog-audit.py
"""

from __future__ import annotations

import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TRANSCRIPTS = REPO / "content" / "transcripts"

TIMESTAMP_LINE = re.compile(r"^\[(\d{2}):(\d{2}):(\d{2})\]", re.M)
FRONTMATTER = re.compile(r"^---\n(.*?)\n---\n", re.DOTALL)
PENDING_BODY = "Transcript pending."


@dataclass
class FileRecord:
    slug: str
    kind: str
    timestamp_lines: int
    youtube_url: str | None
    thumbnail_override: str | None
    has_heading: bool


@dataclass
class Catalog:
    records: list[FileRecord] = field(default_factory=list)

    def of(self, kind: str) -> set[str]:
        return {row.slug for row in self.records if row.kind == kind}

    @property
    def missing_youtube(self) -> list[str]:
        return [row.slug for row in self.records if not row.youtube_url]

    @property
    def missing_heading(self) -> set[str]:
        return {row.slug for row in self.records if row.kind == "timestamped" and not row.has_heading}


def _field(frontmatter: str, key: str) -> str | None:
    match = re.search(rf"^{re.escape(key)}:\s*(.*)$", frontmatter, re.M)
    if not match:
        return None
    value = match.group(1).strip().strip("\"'")
    if value in ("", "null", "~", "None"):
        return None
    return value


def classify_text(text: str) -> tuple[str, int, str | None, str | None, bool]:
    """Return kind, line-start count, youtube_url, thumbnail_override, has_heading.

    kind is timestamped, pending, no_section, or other. no_section means the
    body has neither a ## Transcript heading nor a line that starts with a
    timestamp. A heading is not required for timestamped.
    """
    match = FRONTMATTER.match(text)
    frontmatter = match.group(1) if match else ""
    body = text[match.end() :] if match else text
    youtube = _field(frontmatter, "youtube_url")
    thumbnail = _field(frontmatter, "thumbnail_override")
    has_heading = "## Transcript" in body
    region = body.split("## Transcript", 1)[1] if has_heading else body
    stamps = TIMESTAMP_LINE.findall(region)
    if region.strip() == PENDING_BODY and not stamps:
        return "pending", 0, youtube, thumbnail, has_heading
    if stamps:
        return "timestamped", len(stamps), youtube, thumbnail, has_heading
    if not has_heading:
        return "no_section", 0, youtube, thumbnail, False
    return "other", 0, youtube, thumbnail, True


def audit(transcripts_dir: Path) -> Catalog:
    catalog = Catalog()
    if not transcripts_dir.is_dir():
        return catalog
    for path in sorted(transcripts_dir.glob("*.md")):
        kind, stamps, youtube, thumbnail, has_heading = classify_text(
            path.read_text(encoding="utf-8")
        )
        catalog.records.append(
            FileRecord(path.stem, kind, stamps, youtube, thumbnail, has_heading)
        )
    return catalog


def rule_failures(catalog: Catalog) -> list[str]:
    """Check each file against the rules. Totals are not a rule."""
    failures: list[str] = []
    if not catalog.records:
        failures.append("no transcript files found")
    if catalog.missing_youtube:
        failures.append("missing youtube_url: " + ", ".join(catalog.missing_youtube))
    # A file with no timestamps has to say it is pending. It is not assumed.
    unmarked = sorted(catalog.of("no_section") | catalog.of("other"))
    if unmarked:
        failures.append("no timestamps and not marked pending: " + ", ".join(unmarked))
    return failures


def main() -> None:
    catalog = audit(TRANSCRIPTS)
    timestamp_lines = sum(row.timestamp_lines for row in catalog.records)
    print(f"files {len(catalog.records)}")
    print(f"timestamped {len(catalog.of('timestamped'))} line-starts {timestamp_lines}")
    print(f"missing heading {sorted(catalog.missing_heading)}")
    print(f"pending {sorted(catalog.of('pending'))}")
    failures = rule_failures(catalog)
    if failures:
        for failure in failures:
            print(f"FAIL {failure}", file=sys.stderr)
        sys.exit(1)
    print("ok")


if __name__ == "__main__":
    main()
