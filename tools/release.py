#!/usr/bin/env python3
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO_MOD = os.path.join(HERE, "..", "mods", "marcel")
LIVE_MOD = os.path.expanduser("~/.config/herdr-app/mods/marcel")
SKIP = {"files.json", "gpui-kit.d.ts", "jsconfig.json"}


def main():
    if len(sys.argv) < 2:
        sys.exit("usage: tools/release.py <version> [notes]")
    version, notes = sys.argv[1], " ".join(sys.argv[2:])
    if os.path.isdir(LIVE_MOD):
        shutil.rmtree(REPO_MOD, ignore_errors=True)
        shutil.copytree(LIVE_MOD, REPO_MOD, ignore=shutil.ignore_patterns(*SKIP, ".*"))
    files = sorted(f for f in os.listdir(REPO_MOD) if f not in SKIP and not f.startswith(".") and os.path.isfile(os.path.join(REPO_MOD, f)))
    manifest = {"version": version, "notes": notes, "files": files}
    text = json.dumps(manifest, indent=2) + "\n"
    for target in {REPO_MOD, LIVE_MOD}:
        if os.path.isdir(target):
            with open(os.path.join(target, "files.json"), "w") as f:
                f.write(text)
    print(f"marcel {version}: {len(files)} files. Commit and push to publish.")


if __name__ == "__main__":
    main()
