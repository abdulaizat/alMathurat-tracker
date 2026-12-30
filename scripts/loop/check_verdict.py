#!/usr/bin/env python3
"""Validate a reviewer verdict file, or a verdict line on stdin.

Accepted: a line 'VERDICT: PASS' | 'VERDICT: FAIL' | 'VERDICT: NEEDS_HUMAN'.
Exit 0 on valid, 1 on malformed.
"""
import re, sys

VALID = ("PASS", "FAIL", "NEEDS_HUMAN")
LINE = re.compile(r"^VERDICT:\s*(PASS|FAIL|NEEDS_HUMAN)\s*$")


def check(text):
    for ln in text.splitlines():
        m = LINE.match(ln.strip())
        if m:
            return m.group(1)
    return None


def main():
    if len(sys.argv) > 1:
        text = open(sys.argv[1], encoding="utf-8").read()
    else:
        text = sys.stdin.read()
    v = check(text)
    if v:
        print("VERDICT-VALID: " + v)
        return 0
    print("VERDICT-INVALID")
    return 1


if __name__ == "__main__":
    sys.exit(main())
