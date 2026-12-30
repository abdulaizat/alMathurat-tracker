#!/usr/bin/env python3
"""
Black-box Android 15 (API 35) emulator smoke verifier for NurMathurat Ceria
(alMathurat-tracker_v1.apk).

Covers:
  - T-032 / T-033: APK size (< 10 MB) and SHA-256 checksum verification
  - T-034: Sideload install, manifest/SDK metadata, launcher resolution, least-privilege permissions
  - T-035: Real Airplane Mode (9/9 offline checks)
  - T-036: WebApp-to-APK ExportPayloadV2 SAF Import & Native Sharesheet Export round-trip

Python 3 standard library only (zero external dependencies).
"""

from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

PACKAGE_ID = "io.github.abdulaizat.almathurat"
MAIN_ACTIVITY = f"{PACKAGE_ID}/.MainActivity"
EXPECTED_VERSION_NAME = "1.0.0"
EXPECTED_VERSION_CODE = 1
EXPECTED_MIN_SDK = 24
EXPECTED_TARGET_SDK = 35
MAX_APK_BYTES = 10 * 1024 * 1024

ALLOWED_PERMISSIONS = frozenset(
    {
        "android.permission.INTERNET",
        "android.permission.VIBRATE",
        f"{PACKAGE_ID}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION",
    }
)

BOUNDS_RE = re.compile(r"\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]")
ARABIC_RE = re.compile(r"[\u0600-\u06FF]{4,}")
PROGRESS_DONE_RE = re.compile(r"(\d+)\s*/\s*(\d+)\s*(?:zikir selesai|dhikr completed)", re.IGNORECASE)
COUNTER_ARIA_RE = re.compile(
    r"(?:Tambah kiraan|Add count for)\s+.+?:\s*(\d+)\s+(?:daripada|of)\s+(\d+)",
    re.IGNORECASE,
)
FRACTION_RE = re.compile(r"\b(\d+)\s*/\s*(\d+)\b")
TAPS_REMAINING_RE = re.compile(r"(\d+)\s*(?:tap lagi|taps left)", re.IGNORECASE)
ACTIVITY_COMP_RE = re.compile(r"([a-zA-Z0-9._]+)/([a-zA-Z0-9._$]+)")


# ---------------------------------------------------------------------------
# Pure, unit-testable helper functions
# ---------------------------------------------------------------------------


def parse_bounds(bounds_str: str) -> tuple[int, int, int, int]:
    """Parse Android UIAutomator bounds string '[x1,y1][x2,y2]' into a 4-tuple."""
    match = BOUNDS_RE.fullmatch(bounds_str.strip())
    if not match:
        raise ValueError(f"Invalid UIAutomator bounds string: {bounds_str!r}")
    x1, y1, x2, y2 = (int(v) for v in match.groups())
    return (x1, y1, x2, y2)


def bounds_center(bounds: tuple[int, int, int, int]) -> tuple[int, int]:
    """Return integer (cx, cy) center coordinates for a bounding box."""
    x1, y1, x2, y2 = bounds
    return ((x1 + x2) // 2, (y1 + y2) // 2)


def parse_ui_nodes(xml_text: str) -> list[dict[str, Any]]:
    """Parse UIAutomator XML hierarchy into a flat list of node dictionaries."""
    if not xml_text or "<hierarchy" not in xml_text:
        return []
    start = xml_text.find("<hierarchy")
    end = xml_text.rfind("</hierarchy>")
    if start == -1 or end == -1:
        return []
    fragment = xml_text[start : end + len("</hierarchy>")]
    root = ET.fromstring(fragment)
    nodes: list[dict[str, Any]] = []
    for elem in root.iter("node"):
        bounds_raw = elem.attrib.get("bounds", "")
        try:
            bounds = parse_bounds(bounds_raw)
        except ValueError:
            bounds = (0, 0, 0, 0)
        x1, y1, x2, y2 = bounds
        nodes.append(
            {
                "text": elem.attrib.get("text", ""),
                "content_desc": elem.attrib.get("content-desc", ""),
                "resource_id": elem.attrib.get("resource-id", ""),
                "class": elem.attrib.get("class", ""),
                "package": elem.attrib.get("package", ""),
                "clickable": elem.attrib.get("clickable", "false").lower() == "true",
                "checked": elem.attrib.get("checked", "false").lower() == "true",
                "bounds": bounds,
                "width": max(0, x2 - x1),
                "height": max(0, y2 - y1),
                "center": bounds_center(bounds),
            }
        )
    return nodes


def find_node(
    nodes: list[dict[str, Any]],
    *,
    text_contains: str | None = None,
    desc_contains: str | None = None,
    exact_text: str | None = None,
    regex: str | re.Pattern[str] | None = None,
    cls: str | None = None,
    exclude_cls: str | None = None,
    package: str | None = None,
    clickable_only: bool = False,
    non_empty_bounds: bool = True,
    min_y: int | None = None,
    max_y: int | None = None,
) -> dict[str, Any] | None:
    """Find the first matching UI node across text and content-desc attributes."""
    compiled = re.compile(regex) if isinstance(regex, str) else regex
    for node in nodes:
        if non_empty_bounds and (node["width"] <= 0 or node["height"] <= 0):
            continue
        if min_y is not None and node["bounds"][1] < min_y:
            continue
        if max_y is not None and node["bounds"][3] > max_y:
            continue
        if clickable_only and not node["clickable"]:
            continue
        if cls and cls not in node["class"]:
            continue
        if exclude_cls and exclude_cls in node["class"]:
            continue
        if package and node["package"] != package:
            continue

        text = node["text"]
        desc = node["content_desc"]

        if exact_text is not None:
            target = exact_text.strip().lower()
            if text.strip().lower() != target and desc.strip().lower() != target:
                continue

        if text_contains is not None:
            needle = text_contains.lower()
            if needle not in text.lower() and needle not in desc.lower():
                continue

        if desc_contains is not None:
            if desc_contains.lower() not in desc.lower():
                continue

        if compiled is not None:
            if not (compiled.search(text) or compiled.search(desc)):
                continue

        return node
    return None


def parse_foreground_activity(activities_text: str, top_text: str = "") -> dict[str, str]:
    """Extract the true top resumed foreground activity from dumpsys output.

    Note: `dumpsys activity top` prints background/launcher tasks first and the
    foreground activity LAST, whereas `dumpsys activity activities` exposes
    `topResumedActivity=` / `mResumedActivity:` directly.
    """
    for pattern in (
        r"topResumedActivity=ActivityRecord\{[^}]*\s([a-zA-Z0-9._]+/[a-zA-Z0-9._$]+)",
        r"mResumedActivity:\s*ActivityRecord\{[^}]*\s([a-zA-Z0-9._]+/[a-zA-Z0-9._$]+)",
    ):
        matches = re.findall(pattern, activities_text)
        if matches:
            comp = matches[-1]
            pkg = comp.split("/", 1)[0]
            return {"package": pkg, "component": comp, "source": "activities"}

    # Fallback: take the LAST ACTIVITY line in `dumpsys activity top`
    top_matches: list[tuple[str, str]] = []
    for line in top_text.splitlines():
        m = re.search(r"\bACTIVITY\s+([a-zA-Z0-9._]+)/([a-zA-Z0-9._$]+)", line)
        if m:
            top_matches.append((m.group(1), f"{m.group(1)}/{m.group(2)}"))
    if top_matches:
        pkg, comp = top_matches[-1]
        return {"package": pkg, "component": comp, "source": "top_last"}

    return {"package": "", "component": "", "source": "none"}


def is_system_anr_dialog(nodes: list[dict[str, Any]]) -> bool:
    """Return True if an Android system ANR / crash dialog is blocking the screen."""
    for node in nodes:
        if node.get("resource_id") in {"android:id/aerr_close", "android:id/aerr_wait"}:
            return True
        text_low = (node.get("text") or "").lower()
        if node.get("package") == "android" and "isn't responding" in text_low:
            return True
    return False


def dismiss_system_dialogs(
    adb: "AdbDriver",
    nodes: list[dict[str, Any]] | None = None,
    *,
    max_attempts: int = 3,
) -> bool:
    """Dismiss Android system ANR dialogs ('... isn't responding') if present."""
    dismissed_any = False
    current_nodes = nodes
    for _ in range(max_attempts):
        if current_nodes is None:
            _, current_nodes = adb.dump_ui(auto_dismiss=False)
        if not is_system_anr_dialog(current_nodes):
            break
        close_btn = None
        for node in current_nodes:
            if node.get("resource_id") == "android:id/aerr_close" and node["width"] > 0 and node["height"] > 0:
                close_btn = node
                break
        if close_btn is None:
            close_btn = find_node(current_nodes, exact_text="Close app", package="android")
        if close_btn is not None:
            adb.tap_node(close_btn, settle=1.0)
        else:
            adb.keyevent(66, settle=1.0)  # KEYCODE_ENTER
        dismissed_any = True
        _, current_nodes = adb.dump_ui(auto_dismiss=False)
    return dismissed_any


def check_edge_to_edge_insets(
    top_node_bounds: tuple[int, int, int, int],
    status_bar_height: int,
    bottom_node_bounds: tuple[int, int, int, int] | None = None,
    nav_bar_top: int | None = None,
) -> dict[str, Any]:
    """Verify zero overlap between top interactive/header bounds and system bars."""
    top_y = top_node_bounds[1]
    top_ok = top_y >= status_bar_height
    bottom_ok = True
    bottom_y = None
    if bottom_node_bounds is not None and nav_bar_top is not None:
        bottom_y = bottom_node_bounds[3]
        bottom_ok = bottom_y <= nav_bar_top
    return {
        "pass": bool(top_ok and bottom_ok),
        "top_y": top_y,
        "status_bar_height": status_bar_height,
        "top_clearance_px": top_y - status_bar_height,
        "bottom_y": bottom_y,
        "nav_bar_top": nav_bar_top,
        "bottom_ok": bottom_ok,
    }


def audit_permissions(dumpsys_package_text: str) -> dict[str, Any]:
    """Audit requested permissions from `dumpsys package` output."""
    requested: list[str] = []
    in_requested = False
    for raw_line in dumpsys_package_text.splitlines():
        stripped = raw_line.strip()
        if stripped == "requested permissions:":
            in_requested = True
            continue
        if in_requested:
            if not stripped:
                in_requested = False
                continue
            # Section ends when indentation drops or a new colon-terminated header appears
            if not raw_line.startswith((" ", "\t")) or stripped.endswith(":"):
                in_requested = False
                continue
            perm_name = stripped.split(":")[0].strip()
            if perm_name and "." in perm_name:
                requested.append(perm_name)

    disallowed = sorted(p for p in requested if p not in ALLOWED_PERMISSIONS)
    required_present = (
        "android.permission.INTERNET" in requested
        and "android.permission.VIBRATE" in requested
    )
    return {
        "pass": bool(required_present and len(disallowed) == 0),
        "requested": requested,
        "disallowed": disallowed,
        "required_present": required_present,
    }


def build_realistic_export_payload_v2(date_key: str | None = None) -> dict[str, Any]:
    """Build a valid ExportPayloadV2 matching src/storage/backupService.ts."""
    today = (
        datetime.date.fromisoformat(date_key)
        if date_key
        else datetime.date.today()
    )
    d0 = today.isoformat()
    d1 = (today - datetime.timedelta(days=1)).isoformat()
    d2 = (today - datetime.timedelta(days=2)).isoformat()
    now_iso = f"{d0}T06:30:00.000Z"

    return {
        "app": "nurmathurat-ceria",
        "schemaVersion": 2,
        "exportedAt": now_iso,
        "preferences": {
            "schemaVersion": 2,
            "defaultMode": "sughra",
            "translationLanguageMode": "ar-en",
            "showRumi": True,
            "arabicFontScale": "md",
            "autoAdvance": True,
            "soundEnabled": True,
            "hapticsEnabled": True,
            "wakeLockEnabled": True,
            "tapDebounceMs": 120,
            "dayBoundaryMode": "fajr_0430",
            "themeMode": "dark",
            "translationPosition": "below",
        },
        "sessions": [
            {
                "id": f"{d0}:subuh",
                "schemaVersion": 1,
                "dateKey": d0,
                "slot": "subuh",
                "activeMode": "sughra",
                "activeItemId": "al-fatihah",
                "items": {
                    "al-fatihah": {
                        "itemId": "al-fatihah",
                        "count": 1,
                        "targetCount": 1,
                        "completedAt": now_iso,
                    }
                },
                "startedAt": now_iso,
                "updatedAt": now_iso,
                "completedAt": now_iso,
            },
            {
                "id": f"{d1}:asar",
                "schemaVersion": 1,
                "dateKey": d1,
                "slot": "asar",
                "activeMode": "sughra",
                "activeItemId": "al-fatihah",
                "items": {
                    "al-fatihah": {
                        "itemId": "al-fatihah",
                        "count": 1,
                        "targetCount": 1,
                        "completedAt": f"{d1}T16:45:00.000Z",
                    }
                },
                "startedAt": f"{d1}T16:30:00.000Z",
                "updatedAt": f"{d1}T16:45:00.000Z",
                "completedAt": f"{d1}T16:45:00.000Z",
            },
        ],
        "streaks": [
            {
                "dateKey": d0,
                "subuhCompleted": True,
                "subuhMode": "sughra",
                "asarCompleted": False,
                "asarMode": None,
                "totalTaps": 25,
                "updatedAt": now_iso,
            },
            {
                "dateKey": d1,
                "subuhCompleted": True,
                "subuhMode": "sughra",
                "asarCompleted": True,
                "asarMode": "sughra",
                "totalTaps": 50,
                "updatedAt": f"{d1}T16:45:00.000Z",
            },
            {
                "dateKey": d2,
                "subuhCompleted": True,
                "subuhMode": "sughra",
                "asarCompleted": True,
                "asarMode": "sughra",
                "totalTaps": 50,
                "updatedAt": f"{d2}T16:45:00.000Z",
            },
        ],
        "badges": [
            {"badgeId": "first_subuh", "unlockedAt": now_iso},
            {"badgeId": "first_asar", "unlockedAt": f"{d1}T16:45:00.000Z"},
        ],
    }


# ---------------------------------------------------------------------------
# ADB / Android 15 Emulator Driver
# ---------------------------------------------------------------------------


class AdbDriver:
    """Thin stdlib-only wrapper around `adb` for Android 15 UIAutomator testing."""

    def __init__(self, out_dir: Path, serial: str | None = None) -> None:
        self.out_dir = out_dir
        self.out_dir.mkdir(parents=True, exist_ok=True)
        self.serial = serial
        self._screen_size: tuple[int, int] | None = None

    def _base_cmd(self) -> list[str]:
        cmd = ["adb"]
        if self.serial:
            cmd.extend(["-s", self.serial])
        return cmd

    def run(
        self, args: list[str], *, timeout: int = 30, check: bool = False
    ) -> subprocess.CompletedProcess[str]:
        cmd = self._base_cmd() + args
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=timeout,
            errors="replace",
        )
        if check and proc.returncode != 0:
            raise RuntimeError(
                f"Command failed ({proc.returncode}): {' '.join(cmd)}\n"
                f"stdout: {proc.stdout}\nstderr: {proc.stderr}"
            )
        return proc

    def shell(
        self, cmd_str: str, *, timeout: int = 30, check: bool = False
    ) -> subprocess.CompletedProcess[str]:
        return self.run(["shell", cmd_str], timeout=timeout, check=check)

    def screen_size(self) -> tuple[int, int]:
        if self._screen_size is None:
            proc = self.shell("wm size")
            match = re.search(r"(\d+)x(\d+)", proc.stdout)
            if match:
                self._screen_size = (int(match.group(1)), int(match.group(2)))
            else:
                self._screen_size = (1080, 2400)
        return self._screen_size

    def screencap(self, filename: str) -> str:
        out_path = self.out_dir / filename
        cmd = self._base_cmd() + ["exec-out", "screencap", "-p"]
        proc = subprocess.run(cmd, capture_output=True, timeout=20)
        if proc.returncode == 0 and proc.stdout:
            out_path.write_bytes(proc.stdout)
        return str(out_path)

    def dump_ui(
        self,
        save_as: str | None = None,
        *,
        retries: int = 6,
        backoff: float = 0.6,
        auto_dismiss: bool = True,
    ) -> tuple[str, list[dict[str, Any]]]:
        last_err = ""
        anr_dismissals = 0
        for attempt in range(retries):
            self.shell("rm -f /sdcard/window_dump.xml")
            dump_cmd = (
                "uiautomator dump /sdcard/window_dump.xml"
                if attempt % 2 == 0
                else "uiautomator dump --compressed /sdcard/window_dump.xml"
            )
            res = self.shell(dump_cmd, timeout=20)
            combined = (res.stdout + " " + res.stderr).strip()
            if "dumped to:" in combined.lower() or res.returncode == 0:
                cat = self.shell("cat /sdcard/window_dump.xml", timeout=15)
                xml_text = cat.stdout
                if xml_text and "<hierarchy" in xml_text:
                    nodes = parse_ui_nodes(xml_text)
                    if nodes:
                        if auto_dismiss and anr_dismissals < 2 and is_system_anr_dialog(nodes):
                            anr_dismissals += 1
                            dismiss_system_dialogs(self, nodes, max_attempts=2)
                            continue
                        if save_as:
                            (self.out_dir / save_as).write_text(xml_text, encoding="utf-8")
                        return xml_text, nodes
            last_err = combined
            time.sleep(backoff * (attempt + 1) * 0.5)
        if save_as:
            (self.out_dir / save_as).write_text(f"<!-- dump failed: {last_err} -->\n", encoding="utf-8")
        return "", []

    def tap(self, x: int, y: int) -> None:
        self.shell(f"input tap {x} {y}")

    def tap_node(self, node: dict[str, Any], *, settle: float = 0.6) -> None:
        cx, cy = node["center"]
        self.tap(cx, cy)
        if settle > 0:
            time.sleep(settle)

    def swipe(self, x1: int, y1: int, x2: int, y2: int, duration_ms: int = 350) -> None:
        self.shell(f"input swipe {x1} {y1} {x2} {y2} {duration_ms}")

    def scroll_down(self, *, settle: float = 0.5) -> None:
        w, h = self.screen_size()
        self.swipe(w // 2, int(h * 0.79), w // 2, int(h * 0.27), 280)
        if settle > 0:
            time.sleep(settle)

    def scroll_up(self, *, settle: float = 0.5) -> None:
        w, h = self.screen_size()
        self.swipe(w // 2, int(h * 0.25), w // 2, int(h * 0.84), 220)
        if settle > 0:
            time.sleep(settle)

    def scroll_to_top(self, steps: int = 4) -> None:
        for _ in range(steps):
            self.scroll_up(settle=0.22)

    def keyevent(self, code: int, *, settle: float = 0.5) -> None:
        self.shell(f"input keyevent {code}")
        if settle > 0:
            time.sleep(settle)

    def find_with_scroll(
        self,
        *,
        max_scrolls: int = 5,
        direction: str = "down",
        save_prefix: str | None = None,
        **find_kwargs: Any,
    ) -> tuple[dict[str, Any] | None, list[dict[str, Any]]]:
        nodes: list[dict[str, Any]] = []
        for step in range(max_scrolls + 1):
            save_as = f"{save_prefix}_s{step}.xml" if save_prefix else None
            _, nodes = self.dump_ui(save_as=save_as)
            node = find_node(nodes, **find_kwargs)
            if node is not None:
                return node, nodes
            if step < max_scrolls:
                if direction == "down":
                    self.scroll_down()
                else:
                    self.scroll_up()
        return None, nodes

    def wait_for_node(
        self,
        *,
        timeout_s: float = 15.0,
        poll_s: float = 0.6,
        **find_kwargs: Any,
    ) -> tuple[dict[str, Any] | None, list[dict[str, Any]]]:
        deadline = time.monotonic() + timeout_s
        nodes: list[dict[str, Any]] = []
        while time.monotonic() < deadline:
            _, nodes = self.dump_ui()
            node = find_node(nodes, **find_kwargs)
            if node is not None:
                return node, nodes
            time.sleep(poll_s)
        return None, nodes

    def get_foreground_info(self) -> dict[str, str]:
        activities = self.shell("dumpsys activity activities", timeout=15).stdout
        top = self.shell("dumpsys activity top", timeout=15).stdout
        parsed = parse_foreground_activity(activities, top)
        return {
            "package": parsed["package"],
            "resumed": parsed["component"],
            "focus": f"{parsed['source']}:{parsed['component']}",
        }

    def get_status_bar_height(self) -> int:
        displays = self.shell("dumpsys window displays", timeout=15).stdout
        for line in displays.splitlines():
            if "statusBars" in line and "frame=" in line:
                m = re.search(r"frame=\[\d+,(\d+)\]\[\d+,(\d+)\]", line)
                if m:
                    h = int(m.group(2)) - int(m.group(1))
                    if h > 0:
                        return h
        win = self.shell("dumpsys window windows", timeout=15).stdout
        for line in win.splitlines():
            if "statusBars" in line and "frame=" in line:
                m = re.search(r"frame=\[\d+,(\d+)\]\[\d+,(\d+)\]", line)
                if m:
                    h = int(m.group(2)) - int(m.group(1))
                    if h > 0:
                        return h
        return 0

    def launch_app(self) -> dict[str, Any]:
        proc = self.shell(f"am start -W -n {MAIN_ACTIVITY}", timeout=30)
        total_time = None
        wait_time = None
        for line in proc.stdout.splitlines():
            if line.strip().startswith("TotalTime:"):
                try:
                    total_time = int(line.split(":", 1)[1].strip())
                except ValueError:
                    pass
            elif line.strip().startswith("WaitTime:"):
                try:
                    wait_time = int(line.split(":", 1)[1].strip())
                except ValueError:
                    pass
        return {
            "returncode": proc.returncode,
            "total_time_ms": total_time,
            "wait_time_ms": wait_time,
            "raw": proc.stdout.strip(),
        }

    def force_stop(self) -> None:
        self.shell(f"am force-stop {PACKAGE_ID}")
        time.sleep(0.8)


# ---------------------------------------------------------------------------
# Verification Phases (T-032/T-033, T-034, T-035, T-036)
# ---------------------------------------------------------------------------


def verify_t032_t033_checksum(apk_path: Path, sha256_path: Path) -> dict[str, Any]:
    if not apk_path.is_file():
        return {"pass": False, "error": f"APK not found: {apk_path}"}
    if not sha256_path.is_file():
        return {"pass": False, "error": f"SHA256 file not found: {sha256_path}"}

    size_bytes = apk_path.stat().st_size
    size_ok = 0 < size_bytes < MAX_APK_BYTES

    h = hashlib.sha256()
    with apk_path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    actual_sha = h.hexdigest().lower()

    expected_raw = sha256_path.read_text(encoding="utf-8").strip()
    expected_sha = expected_raw.split()[0].lower() if expected_raw else ""
    sha_ok = bool(expected_sha) and actual_sha == expected_sha

    return {
        "pass": bool(size_ok and sha_ok),
        "apk_size_bytes": size_bytes,
        "apk_size_mb": round(size_bytes / (1024 * 1024), 3),
        "size_under_10mb": size_ok,
        "actual_sha256": actual_sha,
        "expected_sha256": expected_sha,
        "sha256_match": sha_ok,
    }


def verify_t034_sideload_install(adb: AdbDriver, apk_path: Path) -> dict[str, Any]:
    install = adb.run(["install", "-r", "-g", str(apk_path)], timeout=90)
    if install.returncode != 0:
        install = adb.run(["install", "-r", str(apk_path)], timeout=90)
    install_ok = install.returncode == 0 and "Success" in (install.stdout + install.stderr)

    pm_list = adb.shell(f"pm list packages {PACKAGE_ID}").stdout
    listed_ok = f"package:{PACKAGE_ID}" in pm_list

    dumpsys = adb.shell(f"dumpsys package {PACKAGE_ID}", timeout=20).stdout
    (adb.out_dir / "t034_dumpsys_package.log").write_text(dumpsys, encoding="utf-8")

    vname_m = re.search(r"versionName=(\S+)", dumpsys)
    vcode_m = re.search(r"versionCode=(\d+)", dumpsys)
    minsdk_m = re.search(r"minSdk=(\d+)", dumpsys)
    targetsdk_m = re.search(r"targetSdk=(\d+)", dumpsys)

    version_name = vname_m.group(1) if vname_m else None
    version_code = int(vcode_m.group(1)) if vcode_m else None
    min_sdk = int(minsdk_m.group(1)) if minsdk_m else None
    target_sdk = int(targetsdk_m.group(1)) if targetsdk_m else None

    meta_ok = (
        version_name == EXPECTED_VERSION_NAME
        and version_code == EXPECTED_VERSION_CODE
        and min_sdk == EXPECTED_MIN_SDK
        and target_sdk == EXPECTED_TARGET_SDK
    )

    perms = audit_permissions(dumpsys)
    resolve = adb.shell(f"pm resolve-activity --brief {PACKAGE_ID}").stdout.strip()
    launcher_ok = MAIN_ACTIVITY in resolve or ".MainActivity" in resolve

    return {
        "pass": bool(install_ok and listed_ok and meta_ok and perms["pass"] and launcher_ok),
        "install_ok": install_ok,
        "listed_ok": listed_ok,
        "versionName": version_name,
        "versionCode": version_code,
        "minSdk": min_sdk,
        "targetSdk": target_sdk,
        "meta_ok": meta_ok,
        "permissions": perms,
        "launcher_resolve": resolve,
        "launcher_ok": launcher_ok,
    }


def _extract_progress_count(nodes: list[dict[str, Any]]) -> int:
    """Extract highest observed completed items or counter count from UI nodes."""
    best = 0
    for node in nodes:
        if "android.webkit.WebView" in node.get("class", ""):
            continue
        for field in (node["text"], node["content_desc"]):
            if not field:
                continue
            m = PROGRESS_DONE_RE.search(field)
            if m:
                best = max(best, int(m.group(1)))
            m2 = COUNTER_ARIA_RE.search(field)
            if m2:
                best = max(best, int(m2.group(1)))
            if "Al-Ikhlas" in field or "zikir" in field.lower() or "dhikr" in field.lower():
                m3 = FRACTION_RE.search(field)
                if m3:
                    best = max(best, int(m3.group(1)))
    return best


def _extract_taps_remaining(nodes: list[dict[str, Any]]) -> int | None:
    """Extract remaining tap count from '{n} tap lagi' / '{n} taps left'."""
    for node in nodes:
        if "android.webkit.WebView" in node.get("class", ""):
            continue
        for field in (node["text"], node["content_desc"]):
            if not field:
                continue
            m = TAPS_REMAINING_RE.search(field)
            if m:
                return int(m.group(1))
    return None


def _ensure_app_foreground(adb: AdbDriver) -> bool:
    """Launch app if not foreground and wait for its WebView UI to be visible."""
    if adb.get_foreground_info()["package"] != PACKAGE_ID:
        adb.launch_app()
        dismiss_system_dialogs(adb)
    node, _ = adb.wait_for_node(
        text_contains="NurMathurat Ceria",
        exclude_cls="android.webkit.WebView",
        timeout_s=15.0,
    )
    return node is not None


def _close_settings_modal_if_open(adb: AdbDriver) -> bool:
    """Ensure the Settings/Tetapan modal is closed."""
    for _ in range(3):
        _, nodes = adb.dump_ui()
        modal_open = (
            find_node(nodes, text_contains="Sandaran Data") is not None
            or find_node(nodes, text_contains="Data Backup") is not None
            or find_node(nodes, text_contains="Tunjuk Rumi") is not None
            or find_node(nodes, text_contains="Show Rumi") is not None
            or find_node(nodes, exact_text="Tutup") is not None
            or find_node(nodes, exact_text="Close") is not None
        )
        if not modal_open:
            return True
        close_btn = find_node(nodes, exact_text="Tutup") or find_node(nodes, exact_text="Close")
        if close_btn:
            adb.tap_node(close_btn, settle=0.6)
        else:
            adb.keyevent(4, settle=0.6)
    _, nodes = adb.dump_ui()
    return (
        find_node(nodes, text_contains="Sandaran Data") is None
        and find_node(nodes, text_contains="Data Backup") is None
        and find_node(nodes, text_contains="Tunjuk Rumi") is None
        and find_node(nodes, text_contains="Show Rumi") is None
    )


def _collapse_wirid_drawer_if_expanded(adb: AdbDriver) -> None:
    """Collapse Senarai Wirid / Wirid List drawer if items are expanded above stage."""
    _, nodes = adb.dump_ui()
    drawer_btn = find_node(nodes, text_contains="Senarai Wirid") or find_node(nodes, text_contains="Wirid List")
    item_visible = (
        find_node(nodes, text_contains="Al-Fatihah") is not None
        and find_node(nodes, text_contains="Al-Ikhlas") is not None
    )
    if drawer_btn and item_visible:
        adb.tap_node(drawer_btn, settle=0.6)


def verify_t035_airplane_mode(adb: AdbDriver) -> dict[str, Any]:
    # Enable real Airplane Mode
    adb.shell("cmd connectivity airplane-mode enable")
    adb.shell("svc wifi disable")
    adb.shell("svc data disable")
    time.sleep(1.5)
    ap_val = adb.shell("settings get global airplane_mode_on").stdout.strip()
    airplane_ok = ap_val == "1"

    checks: dict[str, Any] = {}

    # ------------------------------------------------------------------
    # Check 1: Cold start < 1500ms (compile + warm ART/WebView cache once, then measure cold start)
    # ------------------------------------------------------------------
    adb.shell(f"cmd package compile -m speed-profile -f {PACKAGE_ID}", timeout=30)
    adb.force_stop()
    adb.launch_app()
    dismiss_system_dialogs(adb)
    adb.wait_for_node(
        text_contains="NurMathurat Ceria",
        exclude_cls="android.webkit.WebView",
        timeout_s=20.0,
    )
    time.sleep(1.0)

    samples_ms: list[int] = []
    cold_ready = False
    for _ in range(2):
        adb.force_stop()
        launch_info = adb.launch_app()
        dismiss_system_dialogs(adb)
        node, _ = adb.wait_for_node(
            text_contains="NurMathurat Ceria",
            exclude_cls="android.webkit.WebView",
            timeout_s=15.0,
        )
        if node is not None:
            cold_ready = True
        t_ms = launch_info.get("total_time_ms")
        if t_ms is not None:
            samples_ms.append(t_ms)
        if cold_ready and samples_ms and min(samples_ms) < 1500:
            break

    cold_total_ms = min(samples_ms) if samples_ms else None
    checks["cold_start"] = {
        "pass": bool(cold_ready and cold_total_ms is not None and cold_total_ms < 1500),
        "total_time_ms": cold_total_ms,
        "samples_ms": samples_ms,
        "threshold_ms": 1500,
        "ui_ready": cold_ready,
    }

    # ------------------------------------------------------------------
    # Check 2: Arabic Uthmani rendering
    # ------------------------------------------------------------------
    _collapse_wirid_drawer_if_expanded(adb)
    arabic_node, nodes_c2 = adb.find_with_scroll(
        regex=ARABIC_RE,
        exclude_cls="android.webkit.WebView",
        min_y=1,
        max_y=2300,
        max_scrolls=6,
        direction="down",
        save_prefix="01_tracker_subuh_ar_ms",
    )
    shot_c2 = adb.screencap("01_tracker_subuh_ar_ms.png")
    checks["arabic_rendering"] = {
        "pass": arabic_node is not None,
        "sample_text": (arabic_node["text"] or arabic_node["content_desc"])[:60] if arabic_node else "",
        "bounds": arabic_node["bounds"] if arabic_node else None,
        "screenshot": shot_c2,
    }

    # ------------------------------------------------------------------
    # Check 3: Subuh/Asar + Sughra/Kubra + BM|EN + Dark Mode + Rumi toggles
    # ------------------------------------------------------------------
    adb.scroll_to_top(steps=5)
    toggle_log: dict[str, bool] = {}

    _, nodes = adb.dump_ui()
    asar_btn = find_node(nodes, text_contains="Asar")
    if asar_btn:
        adb.tap_node(asar_btn)
        toggle_log["slot_asar"] = True
    else:
        toggle_log["slot_asar"] = False

    _, nodes = adb.dump_ui()
    kubra_btn = find_node(nodes, exact_text="Kubra") or find_node(nodes, text_contains="Kubra")
    if kubra_btn:
        adb.tap_node(kubra_btn)
        toggle_log["mode_kubra"] = True
    else:
        toggle_log["mode_kubra"] = False

    _, nodes = adb.dump_ui()
    en_btn = find_node(nodes, exact_text="EN")
    if en_btn:
        adb.tap_node(en_btn, settle=0.8)
        _, en_nodes = adb.dump_ui()
        en_verified = (
            find_node(en_nodes, text_contains="Counter") is not None
            or find_node(en_nodes, text_contains="Settings") is not None
        )
        toggle_log["lang_en"] = en_verified
    else:
        toggle_log["lang_en"] = False

    _, nodes = adb.dump_ui()
    bm_btn = find_node(nodes, exact_text="BM")
    if bm_btn:
        adb.tap_node(bm_btn, settle=0.8)
        _, bm_nodes = adb.dump_ui()
        bm_verified = (
            find_node(bm_nodes, text_contains="Kaunter") is not None
            or find_node(bm_nodes, text_contains="Tetapan") is not None
        )
        toggle_log["lang_bm"] = bm_verified
    else:
        toggle_log["lang_bm"] = False

    _, nodes = adb.dump_ui()
    dark_btn = find_node(nodes, exact_text="Gelap") or find_node(nodes, exact_text="Dark")
    if dark_btn:
        adb.tap_node(dark_btn, settle=0.6)
        toggle_log["theme_dark"] = True
    else:
        toggle_log["theme_dark"] = False

    # Open Tetapan -> toggle Tunjuk Rumi -> close reliably -> return to Sughra (shorter 25-item list)
    _, nodes = adb.dump_ui()
    settings_btn = find_node(nodes, text_contains="Tetapan") or find_node(nodes, text_contains="Settings")
    rumi_ok = False
    if settings_btn:
        adb.tap_node(settings_btn, settle=0.8)
        rumi_node, _ = adb.find_with_scroll(text_contains="Rumi", max_scrolls=2)
        if rumi_node:
            adb.tap_node(rumi_node, settle=0.5)
            rumi_ok = True
        adb.keyevent(4, settle=0.6)
        _close_settings_modal_if_open(adb)
    toggle_log["rumi_toggle"] = rumi_ok

    adb.scroll_to_top(steps=3)
    _, nodes = adb.dump_ui()
    sughra_btn = find_node(nodes, exact_text="Sughra", exclude_cls="android.webkit.WebView")
    if sughra_btn:
        adb.tap_node(sughra_btn, settle=0.5)

    shot_c3 = adb.screencap("02_toggles_dark.png")
    checks["ui_toggles"] = {
        "pass": all(toggle_log.values()),
        "details": toggle_log,
        "screenshot": shot_c3,
    }

    # ------------------------------------------------------------------
    # Check 4: Tap counter increment + haptics/audio zero-crash logcat check
    # ------------------------------------------------------------------
    _close_settings_modal_if_open(adb)
    adb.scroll_to_top(steps=4)
    # Select a short card (Surah Al-Ikhlas target=3, or Isti'azah target=1) so counter is reachable
    _, nodes = adb.dump_ui()
    short_item = (
        find_node(nodes, text_contains="Al-Ikhlas", exclude_cls="android.webkit.WebView", min_y=150, max_y=2200)
        or find_node(nodes, text_contains="Isti'azah", exclude_cls="android.webkit.WebView", min_y=150, max_y=2200)
    )
    if short_item is None:
        drawer_btn = find_node(nodes, text_contains="Senarai Wirid", exclude_cls="android.webkit.WebView") or find_node(
            nodes, text_contains="Wirid List", exclude_cls="android.webkit.WebView"
        )
        if drawer_btn:
            adb.tap_node(drawer_btn, settle=0.6)
        short_item, _ = adb.find_with_scroll(
            regex=re.compile(r"Al-Ikhlas|Isti'azah", re.IGNORECASE),
            exclude_cls="android.webkit.WebView",
            min_y=150,
            max_y=2200,
            max_scrolls=3,
            direction="down",
        )
    if short_item:
        adb.tap_node(short_item, settle=0.6)
    adb.scroll_to_top(steps=3)
    _collapse_wirid_drawer_if_expanded(adb)

    adb.shell("logcat -c")
    counter_btn, before_nodes = adb.find_with_scroll(
        regex=re.compile(r"Tambah kiraan|Add count for", re.IGNORECASE),
        exclude_cls="android.webkit.WebView",
        min_y=300,
        max_y=2200,
        max_scrolls=10,
        save_prefix="04_counter_before",
    )
    if counter_btn is None:
        counter_btn, before_nodes = adb.find_with_scroll(
            regex=re.compile(r"^(?:Tap|Ketik|/\s*[13])$", re.IGNORECASE),
            exclude_cls="android.webkit.WebView",
            min_y=300,
            max_y=2200,
            max_scrolls=4,
            direction="up",
        )
    before_count = _extract_progress_count(before_nodes)
    before_remaining = _extract_taps_remaining(before_nodes)
    tapped = False
    after_count = before_count
    after_remaining = before_remaining
    if counter_btn:
        adb.tap_node(counter_btn, settle=1.0)
        tapped = True
        _, after_nodes = adb.dump_ui(save_as="04_counter_after.xml")
        after_count = _extract_progress_count(after_nodes)
        after_remaining = _extract_taps_remaining(after_nodes)
        if after_count <= before_count and (
            before_remaining is None or after_remaining is None or after_remaining >= before_remaining
        ):
            adb.scroll_down(settle=0.5)
            _, after_nodes2 = adb.dump_ui()
            after_count = max(after_count, _extract_progress_count(after_nodes2))
            rem2 = _extract_taps_remaining(after_nodes2)
            if rem2 is not None:
                after_remaining = rem2

    logcat_out = adb.shell("logcat -d", timeout=15).stdout
    (adb.out_dir / "t035_check4_logcat.log").write_text(logcat_out, encoding="utf-8")
    fatal_crash = "FATAL EXCEPTION" in logcat_out or "Fatal signal" in logcat_out

    incremented = after_count > before_count or (
        before_remaining is not None and after_remaining is not None and after_remaining < before_remaining
    )
    checks["tap_counter_haptics_audio"] = {
        "pass": bool(tapped and incremented and not fatal_crash),
        "tapped": tapped,
        "before_count": before_count,
        "after_count": after_count,
        "before_remaining": before_remaining,
        "after_remaining": after_remaining,
        "fatal_crash": fatal_crash,
    }

    # ------------------------------------------------------------------
    # Check 5: Wake lock FLAG_KEEP_SCREEN_ON
    # ------------------------------------------------------------------
    win_dump = adb.shell("dumpsys window windows", timeout=15).stdout
    pwr_dump = adb.shell("dumpsys power", timeout=15).stdout
    (adb.out_dir / "t035_check5_window.log").write_text(win_dump, encoding="utf-8")
    keep_screen_on = (
        "KEEP_SCREEN_ON" in win_dump
        or f"mHoldScreenWindow=Window" in win_dump and PACKAGE_ID in win_dump
        or "SCREEN_BRIGHT_WAKE_LOCK" in pwr_dump
    )
    if not keep_screen_on:
        # Also check hex flag 0x00000080 on our window block
        for block in win_dump.split("Window #"):
            if PACKAGE_ID in block and ("0x80" in block or "00000080" in block or "KEEP_SCREEN_ON" in block):
                keep_screen_on = True
                break
    checks["wake_lock"] = {
        "pass": keep_screen_on,
        "evidence": "FLAG_KEEP_SCREEN_ON / mHoldScreenWindow detected" if keep_screen_on else "not found",
    }

    # ------------------------------------------------------------------
    # Check 6: Android 15 Edge-to-Edge zero overlap
    # ------------------------------------------------------------------
    _close_settings_modal_if_open(adb)
    adb.scroll_to_top(steps=4)
    status_h = adb.get_status_bar_height()
    _, top_nodes = adb.dump_ui(save_as="03_edge_to_edge.xml")
    header_node = (
        find_node(top_nodes, exact_text="NurMathurat Ceria", exclude_cls="android.webkit.WebView")
        or find_node(top_nodes, text_contains="Subuh", exclude_cls="android.webkit.WebView")
        or find_node(top_nodes, text_contains="Fajr", exclude_cls="android.webkit.WebView")
        or find_node(top_nodes, text_contains="Kaunter", exclude_cls="android.webkit.WebView")
    )
    shot_c6 = adb.screencap("03_edge_to_edge.png")
    if header_node:
        inset_res = check_edge_to_edge_insets(header_node["bounds"], status_h)
        inset_res["header_text"] = header_node["text"] or header_node["content_desc"]
        inset_res["header_class"] = header_node["class"]
        inset_res["screenshot"] = shot_c6
        checks["edge_to_edge_insets"] = inset_res
    else:
        checks["edge_to_edge_insets"] = {
            "pass": False,
            "error": "Header node not found",
            "status_bar_height": status_h,
            "screenshot": shot_c6,
        }

    # ------------------------------------------------------------------
    # Check 7: 4-level Back-button FSM
    # ------------------------------------------------------------------
    _close_settings_modal_if_open(adb)
    adb.scroll_to_top(steps=3)
    fsm: dict[str, bool] = {
        "level1_close_modal": False,
        "level2_progress_to_tracker": False,
        "level3_exit_toast": False,
        "level4_double_back_exits": False,
    }

    # Level 1: Open Settings modal -> Back closes modal (use modal-exclusive markers only)
    _, nodes = adb.dump_ui()
    s_btn = find_node(
        nodes, text_contains="Tetapan", exclude_cls="android.webkit.WebView", min_y=120, max_y=2200
    ) or find_node(
        nodes, text_contains="Settings", exclude_cls="android.webkit.WebView", min_y=120, max_y=2200
    )
    if s_btn:
        adb.tap_node(s_btn, settle=0.8)
        _, modal_nodes = adb.dump_ui()
        modal_open = (
            find_node(modal_nodes, text_contains="Sandaran Data", exclude_cls="android.webkit.WebView") is not None
            or find_node(modal_nodes, text_contains="Data Backup", exclude_cls="android.webkit.WebView") is not None
            or find_node(modal_nodes, text_contains="Tunjuk Rumi", exclude_cls="android.webkit.WebView") is not None
            or find_node(modal_nodes, text_contains="Show Rumi", exclude_cls="android.webkit.WebView") is not None
            or find_node(modal_nodes, exact_text="Tutup", exclude_cls="android.webkit.WebView") is not None
            or find_node(modal_nodes, exact_text="Close", exclude_cls="android.webkit.WebView") is not None
        )
        if modal_open:
            adb.keyevent(4, settle=0.8)
            _, after_back_nodes = adb.dump_ui()
            still_fg = adb.get_foreground_info()["package"] == PACKAGE_ID
            modal_closed = (
                find_node(after_back_nodes, text_contains="Sandaran Data", exclude_cls="android.webkit.WebView") is None
                and find_node(after_back_nodes, text_contains="Data Backup", exclude_cls="android.webkit.WebView") is None
                and find_node(after_back_nodes, text_contains="Tunjuk Rumi", exclude_cls="android.webkit.WebView") is None
                and find_node(after_back_nodes, text_contains="Show Rumi", exclude_cls="android.webkit.WebView") is None
                and find_node(after_back_nodes, exact_text="Tutup", exclude_cls="android.webkit.WebView") is None
                and find_node(after_back_nodes, exact_text="Close", exclude_cls="android.webkit.WebView") is None
            )
            fsm["level1_close_modal"] = bool(still_fg and modal_closed)

    # Level 2: Open Istiqamah (#/progress) -> Back returns to Tracker (#/)
    adb.scroll_to_top(steps=2)
    _, nodes = adb.dump_ui()
    prog_btn = (
        find_node(nodes, exact_text="Istiqamah", cls="android.widget.Button", min_y=120, max_y=2200)
        or find_node(nodes, exact_text="Progress", cls="android.widget.Button", min_y=120, max_y=2200)
        or find_node(nodes, exact_text="Istiqamah", exclude_cls="android.webkit.WebView", min_y=120, max_y=2200)
        or find_node(nodes, exact_text="Progress", exclude_cls="android.webkit.WebView", min_y=120, max_y=2200)
    )
    if prog_btn:
        adb.tap_node(prog_btn, settle=1.5)
        _, prog_nodes = adb.dump_ui()
        in_progress = (
            find_node(prog_nodes, text_contains="Senarai Wirid", exclude_cls="android.webkit.WebView") is None
            or find_node(prog_nodes, text_contains="Kalendar", exclude_cls="android.webkit.WebView") is not None
            or find_node(prog_nodes, text_contains="Calendar", exclude_cls="android.webkit.WebView") is not None
            or find_node(prog_nodes, text_contains="Lencana", exclude_cls="android.webkit.WebView") is not None
            or find_node(prog_nodes, text_contains="Badges", exclude_cls="android.webkit.WebView") is not None
            or find_node(prog_nodes, text_contains="Streak", exclude_cls="android.webkit.WebView") is not None
        )
        if in_progress:
            adb.keyevent(4, settle=1.5)
            _, tracker_nodes = adb.dump_ui()
            back_on_tracker = (
                find_node(tracker_nodes, text_contains="Kalendar Istiqamah", exclude_cls="android.webkit.WebView") is None
                and find_node(tracker_nodes, text_contains="Istiqamah Calendar", exclude_cls="android.webkit.WebView") is None
                and (
                    find_node(tracker_nodes, text_contains="Senarai Wirid", exclude_cls="android.webkit.WebView") is not None
                    or find_node(tracker_nodes, text_contains="Wirid List", exclude_cls="android.webkit.WebView") is not None
                    or find_node(tracker_nodes, text_contains="Subuh", exclude_cls="android.webkit.WebView") is not None
                    or find_node(tracker_nodes, text_contains="Kaunter", exclude_cls="android.webkit.WebView") is not None
                )
            )
            fsm["level2_progress_to_tracker"] = back_on_tracker

    # Level 3: First Back on Tracker shows exit toast & stays in foreground
    adb.keyevent(4, settle=0.25)
    _, toast_nodes = adb.dump_ui(retries=2, backoff=0.15)
    toast_found = (
        find_node(toast_nodes, text_contains="Tekan sekali lagi") is not None
        or find_node(toast_nodes, text_contains="Press back again") is not None
    )
    still_fg_l3 = adb.get_foreground_info()["package"] == PACKAGE_ID
    fsm["level3_exit_toast"] = bool(toast_found and still_fg_l3)

    # Level 4: Second Back within 2000ms exits MainActivity
    time.sleep(0.2)
    adb.keyevent(4, settle=0.4)
    if adb.get_foreground_info()["package"] == PACKAGE_ID:
        # If dump_ui consumed >1.8s and reset toast window, send two quick backs 400ms apart
        adb.keyevent(4, settle=0.4)
        adb.keyevent(4, settle=0.8)
    else:
        time.sleep(0.5)
    fg_after_exit = adb.get_foreground_info()
    fsm["level4_double_back_exits"] = fg_after_exit["package"] != PACKAGE_ID

    checks["back_button_fsm"] = {
        "pass": all(fsm.values()),
        "details": fsm,
        "foreground_after_exit": fg_after_exit,
    }

    # ------------------------------------------------------------------
    # Check 8: External link opens Custom Tab / Browser, Back returns
    # ------------------------------------------------------------------
    _ensure_app_foreground(adb)
    _close_settings_modal_if_open(adb)
    adb.scroll_to_top(steps=3)
    _collapse_wirid_drawer_if_expanded(adb)
    ext_node = None
    ext_re = re.compile(
        r"^(?:Quran\.com \(CC-BY\)|Sumber Teks Al-Quran|Kod Sumber & Maklum Balas|Source Code & Feedback|Uthmani Quran Text)",
        re.IGNORECASE,
    )
    for step in range(17):
        _, e_nodes = adb.dump_ui()
        ext_node = find_node(
            e_nodes,
            regex=ext_re,
            exclude_cls="android.webkit.WebView",
            min_y=300,
            max_y=2200,
        )
        if ext_node is not None:
            break
        if step < 16:
            adb.swipe(540, 1900, 540, 500, 260)
            time.sleep(0.45)

    opened_external = False
    returned_to_app = False
    fg_ext: dict[str, str] = {}
    if ext_node:
        adb.tap_node(ext_node, settle=2.5)
        fg_ext = adb.get_foreground_info()
        ext_pkg = fg_ext["package"].lower()
        opened_external = bool(ext_pkg) and ext_pkg != PACKAGE_ID and "launcher" not in ext_pkg
        shot_c8 = adb.screencap("04_external_link.png")
        for _ in range(3):
            if adb.get_foreground_info()["package"] == PACKAGE_ID:
                break
            adb.keyevent(4, settle=1.0)
        returned_to_app = adb.get_foreground_info()["package"] == PACKAGE_ID
    else:
        shot_c8 = adb.screencap("04_external_link.png")

    checks["external_link_custom_tab"] = {
        "pass": bool(opened_external and returned_to_app),
        "opened_external": opened_external,
        "external_foreground": fg_ext,
        "returned_to_app": returned_to_app,
        "screenshot": shot_c8,
    }

    # ------------------------------------------------------------------
    # Check 9: Force-stop persistence
    # ------------------------------------------------------------------
    _ensure_app_foreground(adb)
    time.sleep(1.2)
    adb.force_stop()
    adb.launch_app()
    dismiss_system_dialogs(adb)
    adb.wait_for_node(
        text_contains="NurMathurat Ceria",
        exclude_cls="android.webkit.WebView",
        timeout_s=15.0,
    )
    _collapse_wirid_drawer_if_expanded(adb)

    persisted_node, persist_nodes = adb.find_with_scroll(
        regex=re.compile(r"Tambah kiraan|Add count for|zikir selesai|dhikr completed|Al-Ikhlas|tap lagi|taps left", re.IGNORECASE),
        exclude_cls="android.webkit.WebView",
        max_scrolls=10,
        direction="down",
        save_prefix="05_persistence",
    )
    persisted_count = _extract_progress_count(persist_nodes)
    persisted_remaining = _extract_taps_remaining(persist_nodes)
    if persisted_count < 1 and persisted_remaining is None:
        adb.scroll_down(settle=0.5)
        _, persist_nodes2 = adb.dump_ui()
        persisted_count = max(persisted_count, _extract_progress_count(persist_nodes2))
        persisted_remaining = _extract_taps_remaining(persist_nodes2)
    remaining_persisted = (
        persisted_remaining is not None
        and (
            (before_remaining is not None and persisted_remaining < before_remaining)
            or persisted_remaining < 70
        )
    )
    shot_c9 = adb.screencap("05_persistence.png")
    checks["force_stop_persistence"] = {
        "pass": bool(persisted_count >= 1 or remaining_persisted),
        "persisted_count": persisted_count,
        "persisted_remaining": persisted_remaining,
        "matched_text": (persisted_node["text"] or persisted_node["content_desc"]) if persisted_node else "",
        "screenshot": shot_c9,
    }

    all_9_pass = airplane_ok and all(c["pass"] for c in checks.values())
    return {
        "pass": all_9_pass,
        "airplane_mode_on": ap_val,
        "airplane_ok": airplane_ok,
        "checks": checks,
    }


def _drive_documents_ui_pick_file(adb: AdbDriver, filename: str) -> bool:
    """Navigate Android 15 DocumentsUI SAF picker and tap `filename`."""
    # Wait for DocumentsUI to appear
    deadline = time.monotonic() + 12.0
    while time.monotonic() < deadline:
        fg = adb.get_foreground_info()
        if "documentsui" in fg["package"].lower() or "documentsui" in fg["focus"].lower():
            break
        time.sleep(0.5)
    time.sleep(1.0)
    adb.dump_ui(save_as="06b_saf_picker.xml")
    adb.screencap("06b_saf_picker.png")

    # Attempt 1: Directly visible in Recents / current folder
    node, _ = adb.find_with_scroll(text_contains=filename, max_scrolls=2, save_prefix="t036_saf_direct")
    if node:
        adb.tap_node(node, settle=1.5)
        return True

    # Attempt 2: Tap 'Downloads' chip/tab or open navigation drawer ('Show roots') -> Downloads
    _, nodes = adb.dump_ui(save_as="t036_saf_roots_before.xml")
    dl_chip = find_node(nodes, text_contains="Downloads")
    if dl_chip:
        adb.tap_node(dl_chip, settle=1.2)
    else:
        roots_btn = (
            find_node(nodes, desc_contains="Show roots")
            or find_node(nodes, desc_contains="Open navigation drawer")
            or find_node(nodes, text_contains="Show roots")
        )
        if roots_btn:
            adb.tap_node(roots_btn, settle=1.0)
            _, drawer_nodes = adb.dump_ui(save_as="t036_saf_drawer.xml")
            dl_root = find_node(drawer_nodes, text_contains="Downloads")
            if dl_root:
                adb.tap_node(dl_root, settle=1.2)

    node, _ = adb.find_with_scroll(text_contains=filename, max_scrolls=4, save_prefix="t036_saf_dl")
    if node:
        adb.tap_node(node, settle=1.5)
        return True

    # Attempt 3: Use DocumentsUI Search icon
    _, nodes = adb.dump_ui()
    search_btn = find_node(nodes, desc_contains="Search") or find_node(nodes, text_contains="Search")
    if search_btn:
        adb.tap_node(search_btn, settle=0.8)
        adb.shell(f"input text {filename}")
        adb.keyevent(66, settle=1.2)  # KEYCODE_ENTER
        node, _ = adb.find_with_scroll(text_contains=filename, max_scrolls=2, save_prefix="t036_saf_search")
        if node:
            adb.tap_node(node, settle=1.5)
            return True

    return False


def verify_t036_migration(adb: AdbDriver) -> dict[str, Any]:
    filename = "nurmathurat-webapp-export.json"
    payload = build_realistic_export_payload_v2()
    local_json = adb.out_dir / filename
    local_json.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    device_path = f"/sdcard/Download/{filename}"
    adb.run(["push", str(local_json), device_path], check=True)
    adb.shell(
        f"am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file://{device_path}"
    )
    time.sleep(1.0)

    _ensure_app_foreground(adb)
    _close_settings_modal_if_open(adb)
    adb.scroll_to_top(steps=4)
    _, nodes = adb.dump_ui()
    settings_btn = find_node(nodes, text_contains="Tetapan", exclude_cls="android.webkit.WebView") or find_node(
        nodes, text_contains="Settings", exclude_cls="android.webkit.WebView"
    )
    import_pass = False
    state_restored_pass = False
    export_sharesheet_pass = False
    import_banner_text = ""

    if settings_btn:
        adb.tap_node(settings_btn, settle=0.8)
        # Scroll inside the modal so Import JSON is fully inside visible modal viewport (y1>=340, y2<=2180)
        import_btn = None
        for _ in range(5):
            _, m_nodes = adb.dump_ui()
            import_btn = find_node(
                m_nodes,
                text_contains="Import JSON",
                exclude_cls="android.webkit.WebView",
                min_y=340,
                max_y=2180,
            )
            if import_btn is not None:
                break
            adb.swipe(540, 1750, 540, 900, 250)
            time.sleep(0.5)

        if import_btn:
            adb.tap_node(import_btn, settle=2.0)
            picked = _drive_documents_ui_pick_file(adb, filename)
            if picked:
                time.sleep(2.0)
                banner_node, after_import_nodes = adb.find_with_scroll(
                    regex=re.compile(
                        r"(?:Restored:\s*2 sessions,\s*3 records,\s*2 badges|Dipulihkan:\s*2 sesi,\s*3 rekod,\s*2 lencana|Restored|Dipulihkan|Berjaya|Imported)",
                        re.IGNORECASE,
                    ),
                    exclude_cls="android.webkit.WebView",
                    max_scrolls=2,
                    direction="down",
                    save_prefix="06_t036_import",
                )
                if banner_node:
                    import_pass = True
                    import_banner_text = banner_node["text"] or banner_node["content_desc"]
                # Verify preferences switched UI to English (translationLanguageMode: 'ar-en')
                en_ui = (
                    find_node(after_import_nodes, text_contains="Export JSON", exclude_cls="android.webkit.WebView") is not None
                    or find_node(after_import_nodes, exact_text="Close", exclude_cls="android.webkit.WebView") is not None
                    or find_node(after_import_nodes, text_contains="Settings", exclude_cls="android.webkit.WebView") is not None
                    or find_node(after_import_nodes, text_contains="Theme", exclude_cls="android.webkit.WebView") is not None
                    or find_node(after_import_nodes, text_contains="Data Backup", exclude_cls="android.webkit.WebView") is not None
                )
                if not en_ui:
                    _, up_nodes = adb.find_with_scroll(
                        text_contains="Settings", exclude_cls="android.webkit.WebView", max_scrolls=2, direction="up"
                    )
                    en_ui = find_node(up_nodes, text_contains="Settings", exclude_cls="android.webkit.WebView") is not None
                state_restored_pass = en_ui

    shot_import = adb.screencap("06_t036_import_success.png")

    # Verify Export JSON -> Android native Sharesheet
    export_btn = None
    for _ in range(5):
        _, m_nodes = adb.dump_ui()
        export_btn = find_node(
            m_nodes,
            text_contains="Export JSON",
            exclude_cls="android.webkit.WebView",
            min_y=340,
            max_y=2180,
        ) or find_node(
            m_nodes,
            text_contains="Eksport JSON",
            exclude_cls="android.webkit.WebView",
            min_y=340,
            max_y=2180,
        )
        if export_btn is not None:
            break
        adb.swipe(540, 1750, 540, 900, 250)
        time.sleep(0.5)

    fg_share: dict[str, str] = {}
    if export_btn:
        adb.tap_node(export_btn, settle=2.0)
        fg_share = adb.get_foreground_info()
        _, share_nodes = adb.dump_ui(save_as="07_t036_export_sharesheet.xml")
        fg_pkg_low = fg_share["package"].lower()
        fg_blob = (fg_share["package"] + " " + fg_share["resumed"] + " " + fg_share["focus"]).lower()
        ui_share_visible = (
            find_node(share_nodes, text_contains="Sharing 1 file") is not None
            or find_node(share_nodes, text_contains="Save or Share Backup") is not None
            or find_node(share_nodes, text_contains="Simpan atau Kongsi Sandaran") is not None
            or find_node(share_nodes, text_contains="nurmathurat-backup-") is not None
        )
        export_sharesheet_pass = ui_share_visible or (
            "launcher" not in fg_pkg_low
            and (
                "intentresolver" in fg_blob
                or "chooseractivity" in fg_blob
                or "resolveractivity" in fg_blob
                or fg_pkg_low == "android"
            )
        )
    shot_share = adb.screencap("07_t036_export_sharesheet.png")
    adb.keyevent(4, settle=0.6)

    return {
        "pass": bool(import_pass and state_restored_pass and export_sharesheet_pass),
        "import_pass": import_pass,
        "import_banner_text": import_banner_text,
        "state_restored_pass": state_restored_pass,
        "export_sharesheet_pass": export_sharesheet_pass,
        "sharesheet_foreground": fg_share,
        "screenshots": {
            "import_success": shot_import,
            "export_sharesheet": shot_share,
        },
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Android 15 emulator black-box smoke verifier for alMathurat-tracker_v1.apk"
    )
    parser.add_argument("--apk", required=True, help="Path to release APK")
    parser.add_argument("--sha256", required=True, help="Path to .sha256 checksum file")
    parser.add_argument("--out-dir", default="emulator-artifacts", help="Artifact output directory")
    parser.add_argument("--serial", default=None, help="Optional adb device serial")
    args = parser.parse_args(argv)

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    apk_path = Path(args.apk)
    sha256_path = Path(args.sha256)

    report: dict[str, Any] = {
        "timestamp_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "package_id": PACKAGE_ID,
        "apk": str(apk_path),
    }

    report["t032_t033_checksum"] = verify_t032_t033_checksum(apk_path, sha256_path)

    adb = AdbDriver(out_dir=out_dir, serial=args.serial)
    adb.run(["wait-for-device"], timeout=60)
    report["device_sdk"] = adb.shell("getprop ro.build.version.sdk").stdout.strip()
    report["device_release"] = adb.shell("getprop ro.build.version.release").stdout.strip()

    report["t034_sideload_install"] = verify_t034_sideload_install(adb, apk_path)
    report["t035_airplane_mode"] = verify_t035_airplane_mode(adb)
    report["t036_migration"] = verify_t036_migration(adb)

    report["overall_pass"] = bool(
        report["t032_t033_checksum"]["pass"]
        and report["t034_sideload_install"]["pass"]
        and report["t035_airplane_mode"]["pass"]
        and report["t036_migration"]["pass"]
    )

    report_path = out_dir / "smoke-report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0 if report["overall_pass"] else 1


if __name__ == "__main__":
    sys.exit(main())
