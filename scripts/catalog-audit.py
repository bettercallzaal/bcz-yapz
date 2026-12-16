#!/usr/bin/env python3
"""Read content/transcripts and classify each episode file.

Does not download captions, call a network API, or edit episode files.
Exit 0 when every file has a youtube_url and the catalog matches the
baseline at the bottom of this file. Exit 1 when it does not.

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

# Locked to bettercallzaal/bcz-yapz main at 8a028ce (2026-12-09).
# Update these sets in the same commit that changes the catalog.
NO_TRANSCRIPT_SECTION = frozenset({"2026-04-26-andy-minton-hangry-animals"})
PENDING = frozenset(
    {
        "2026-08-26-dank-phart",
        "2026-10-13-gabriel-found-some",
        "2026-11-17-krem-beats",
        "2026-11-21-moses-polyraiders",
        "2026-11-22-gneric-vibez",
        "2026-11-26-iman-afrikah-songchainn",
        "2026-12-08-tom-jubjub",
    }
)
# Krem has its own image. Dank still falls through to the shared default.
THUMBNAIL_PRESENT = frozenset({"2026-11-17-krem-beats"})
THUMBNAIL_ABSENT = frozenset({"2026-08-26-dank-phart"})
TIMESTAMPED_COUNT = 25


@dataclass
class FileRecord:
    slug: str
    kind: str
    timestamp_lines: int
    youtube_url: str | None
    thumbnail_override: str | None


@dataclass
class Catalog:
    records: list[FileRecord] = field(default_factory=list)

    def of(self, kind: str) -> set[str]:
        return {row.slug for row in self.records if row.kind == kind}

    @property
    def missing_youtube(self) -> list[str]:
        return [row.slug for row in self.records if not row.youtube_url]


def _field(frontmatter: str, key: str) -> str | None:
    match = re.search(rf"^{re.escape(key)}:\s*(.*)$", frontmatter, re.M)
    if not match:
        return None
    value = match.group(1).strip().strip("\"'")
    if value in ("", "null", "~", "None"):
        return None
    return value


def classify_text(text: str) -> tuple[str, int, str | None, str | None]:
    """Return kind, timestamp-line count, youtube_url, thumbnail_override."""
    match = FRONTMATTER.match(text)
    frontmatter = match.group(1) if match else ""
    body = text[match.end() :] if match else text
    youtube = _field(frontmatter, "youtube_url")
    thumbnail = _field(frontmatter, "thumbnail_override")
    parts = body.split("## Transcript", 1)
    if len(parts) == 1:
        return "no_section", 0, youtube, thumbnail
    transcript = parts[1].strip()
    stamps = TIMESTAMP_LINE.findall(transcript)
    if transcript == PENDING_BODY and not stamps:
        return "pending", 0, youtube, thumbnail
    if stamps:
        return "timestamped", len(stamps), youtube, thumbnail
    return "other", 0, youtube, thumbnail


def audit(transcripts_dir: Path) -> Catalog:
    catalog = Catalog()
    if not transcripts_dir.is_dir():
        return catalog
    for path in sorted(transcripts_dir.glob("*.md")):
        kind, stamps, youtube, thumbnail = classify_text(
            path.read_text(encoding="utf-8")
        )
        catalog.records.append(
            FileRecord(path.stem, kind, stamps, youtube, thumbnail)
        )
    return catalog


def baseline_failures(catalog: Catalog) -> list[str]:
    failures: list[str] = []
    if catalog.missing_youtube:
        failures.append("missing youtube_url: " + ", ".join(catalog.missing_youtube))
    timestamped = catalog.of("timestamped")
    no_section = catalog.of("no_section")
    pending = catalog.of("pending")
    other = catalog.of("other")
    if len(timestamped) != TIMESTAMPED_COUNT:
        failures.append(
            f"timestamped {len(timestamped)}, baseline {TIMESTAMPED_COUNT}"
        )
    if no_section != NO_TRANSCRIPT_SECTION:
        failures.append(f"no transcript section: {sorted(no_section)}")
    if pending != PENDING:
        failures.append(f"pending stubs: {sorted(pending)}")
    if other:
        failures.append(f"unclassified: {sorted(other)}")
    present = {
        row.slug
        for row in catalog.records
        if row.slug in THUMBNAIL_PRESENT and row.thumbnail_override
    }
    if present != THUMBNAIL_PRESENT:
        failures.append(f"expected own thumbnail missing: {sorted(THUMBNAIL_PRESENT - present)}")
    absent = {
        row.slug
        for row in catalog.records
        if row.slug in THUMBNAIL_ABSENT and not row.thumbnail_override
    }
    if absent != THUMBNAIL_ABSENT:
        failures.append(
            f"expected default thumbnail now has an override: {sorted(THUMBNAIL_ABSENT - absent)}"
        )
    return failures


def main() -> None:
    catalog = audit(TRANSCRIPTS)
    timestamp_lines = sum(row.timestamp_lines for row in catalog.records)
    print(f"files {len(catalog.records)}")
    print(f"timestamped {len(catalog.of('timestamped'))} lines {timestamp_lines}")
    print(f"no_section {sorted(catalog.of('no_section'))}")
    print(f"pending {sorted(catalog.of('pending'))}")
    failures = baseline_failures(catalog)
    if failures:
        for failure in failures:
            print(f"FAIL {failure}", file=sys.stderr)
        sys.exit(1)
    print("ok")


if __name__ == "__main__":
    main()
