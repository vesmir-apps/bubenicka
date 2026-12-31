#!/usr/bin/env python3
"""
make-offline-list.py - Writes offline-files.js, the list of files kept in the phone.

What it does:  looks for every file that the app needs and calculates a version
               from their contents. If a single letter changes, the version changes
               and the phones offer to update.
How to use it: python3 tools/make-offline-list.py            writes offline-files.js
               python3 tools/make-offline-list.py --print    only shows it (for the tests)
Depends on:    Python 3. Nothing has to be installed.
"""

import hashlib
import json
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
NEEDED_FOLDERS = ["css", "js", "assets"]
NEEDED_FILES = ["index.html", "manifest.webmanifest"]
NOT_NEEDED = {".txt"}                   # the licenses of the typefaces


def needed_files():
    found = [APP / name for name in NEEDED_FILES]
    for folder in NEEDED_FOLDERS:
        found += [path for path in (APP / folder).rglob("*") if path.is_file() and path.suffix not in NOT_NEEDED]
    return sorted(path.relative_to(APP).as_posix() for path in found)


def version_of(files):
    """The service worker counts too: changing it is also a new version."""
    digest = hashlib.sha256()
    for name in [*files, "service-worker.js"]:
        digest.update(name.encode())
        digest.update((APP / name).read_bytes())
    return digest.hexdigest()[:12]


def main():
    files = needed_files()
    content = json.dumps({"version": version_of(files), "files": ["./", *files]}, indent=1, ensure_ascii=False)
    text = f"/* Made by tools/make-offline-list.py. Do not change it by hand. */\nself.OFFLINE = {content};\n"
    if "--print" in sys.argv:
        sys.stdout.write(text)
        return
    (APP / "offline-files.js").write_text(text, encoding="utf-8")
    print(f"offline-files.js: {len(files)} files")


if __name__ == "__main__":
    main()
