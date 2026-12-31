#!/usr/bin/env python3
"""Check required foundation files and optionally a conventional PR title."""
import argparse
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
REQUIRED = ("README.md", "AGENTS.md", "CONTRIBUTING.md", "SECURITY.md", "LICENSE",
            "docs/architecture.md", "docs/roadmap.md", "docs/licensing.md",
            ".github/PULL_REQUEST_TEMPLATE.md", "site/index.html")
TITLE = re.compile(r"^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)\([a-z0-9][a-z0-9-]*\)(!)?: [^\s].*$")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--title")
    args = parser.parse_args()
    errors = [f"Missing {name}" for name in REQUIRED if not (ROOT / name).is_file()]
    if args.title is not None and not TITLE.fullmatch(args.title):
        errors.append("PR title must use a conventional type, scope, and description, e.g. docs(workflow): explain setup")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print("Foundation checks passed")
    return 0

if __name__ == "__main__":
    sys.exit(main())
