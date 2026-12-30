#!/usr/bin/env python3
"""Claude Code hook: expose loop stack table (parity with scripts/loop/loop_state.py)."""
import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "scripts", "loop"))
import loop_core

if __name__ == "__main__":
    sys.exit(loop_core.main())
