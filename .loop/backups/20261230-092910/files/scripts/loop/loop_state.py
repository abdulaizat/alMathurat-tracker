#!/usr/bin/env python3
"""Wrapper exposing the loop stack table (used by hooks and probes)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import loop_core

if __name__ == "__main__":
    sys.exit(loop_core.main())
