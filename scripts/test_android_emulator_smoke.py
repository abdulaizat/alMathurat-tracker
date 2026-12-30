#!/usr/bin/env python3
"""Unit tests for scripts/android_emulator_smoke.py (Python 3 stdlib only)."""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import android_emulator_smoke as smoke


SAMPLE_XML = """<?xml version='1.0' encoding='UTF-8' standalone='yes' ?>
<hierarchy rotation="0">
  <node index="0" text="" resource-id="" class="android.widget.FrameLayout"
        package="io.github.abdulaizat.almathurat" content-desc="" clickable="false"
        bounds="[0,0][1080,2400]">
    <node index="0" text="NurMathurat Ceria" resource-id="" class="android.view.View"
          package="io.github.abdulaizat.almathurat" content-desc="" clickable="false"
          bounds="[48,132][680,210]" />
    <node index="1" text="" resource-id="" class="android.widget.Button"
          package="io.github.abdulaizat.almathurat"
          content-desc="Tambah kiraan Al-Fatihah: 0 daripada 1" clickable="true"
          bounds="[340,1200][740,1600]" />
    <node index="2" text="بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ" resource-id=""
          class="android.view.View" package="io.github.abdulaizat.almathurat"
          content-desc="" clickable="false" bounds="[60,420][1020,560]" />
    <node index="3" text="HiddenZero" resource-id="" class="android.view.View"
          package="io.github.abdulaizat.almathurat" content-desc="" clickable="false"
          bounds="[0,0][0,0]" />
  </node>
</hierarchy>
"""


class TestAndroidEmulatorSmoke(unittest.TestCase):
    def test_parse_bounds_and_center(self) -> None:
        bounds = smoke.parse_bounds("[48,132][680,210]")
        self.assertEqual(bounds, (48, 132, 680, 210))
        self.assertEqual(smoke.bounds_center(bounds), (364, 171))
        with self.assertRaises(ValueError):
            smoke.parse_bounds("invalid-bounds")

    def test_find_node_by_text_desc_and_arabic_regex(self) -> None:
        nodes = smoke.parse_ui_nodes(SAMPLE_XML)
        self.assertEqual(len(nodes), 5)

        title = smoke.find_node(nodes, text_contains="nurmathurat ceria")
        self.assertIsNotNone(title)
        assert title is not None
        self.assertEqual(title["bounds"], (48, 132, 680, 210))

        counter = smoke.find_node(nodes, text_contains="Tambah kiraan", clickable_only=True)
        self.assertIsNotNone(counter)
        assert counter is not None
        self.assertEqual(counter["center"], (540, 1400))

        counter_by_desc = smoke.find_node(nodes, desc_contains="Al-Fatihah")
        self.assertIsNotNone(counter_by_desc)

        arabic = smoke.find_node(nodes, regex=smoke.ARABIC_RE)
        self.assertIsNotNone(arabic)
        assert arabic is not None
        self.assertIn("ٱللَّهِ", arabic["text"])

        # Zero-area nodes are skipped by default
        hidden = smoke.find_node(nodes, exact_text="HiddenZero")
        self.assertIsNone(hidden)

    def test_check_edge_to_edge_insets_pass_and_overlap_fail(self) -> None:
        ok = smoke.check_edge_to_edge_insets(
            top_node_bounds=(48, 132, 680, 210),
            status_bar_height=118,
            bottom_node_bounds=(48, 2100, 1032, 2240),
            nav_bar_top=2274,
        )
        self.assertTrue(ok["pass"])
        self.assertEqual(ok["top_clearance_px"], 14)

        top_overlap = smoke.check_edge_to_edge_insets(
            top_node_bounds=(48, 60, 680, 140),
            status_bar_height=118,
        )
        self.assertFalse(top_overlap["pass"])
        self.assertLess(top_overlap["top_clearance_px"], 0)

        bottom_overlap = smoke.check_edge_to_edge_insets(
            top_node_bounds=(48, 132, 680, 210),
            status_bar_height=118,
            bottom_node_bounds=(48, 2200, 1032, 2320),
            nav_bar_top=2274,
        )
        self.assertFalse(bottom_overlap["pass"])
        self.assertFalse(bottom_overlap["bottom_ok"])

    def test_audit_permissions_allows_only_internet_and_vibrate_and_rejects_dangerous(self) -> None:
        clean_dumpsys = """
    requested permissions:
      android.permission.INTERNET
      android.permission.VIBRATE
      io.github.abdulaizat.almathurat.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION
    install permissions:
      android.permission.INTERNET: granted=true
"""
        res_clean = smoke.audit_permissions(clean_dumpsys)
        self.assertTrue(res_clean["pass"])
        self.assertEqual(res_clean["disallowed"], [])

        dangerous_dumpsys = """
    requested permissions:
      android.permission.INTERNET
      android.permission.VIBRATE
      android.permission.CAMERA
      android.permission.READ_EXTERNAL_STORAGE
    install permissions:
      android.permission.INTERNET: granted=true
"""
        res_bad = smoke.audit_permissions(dangerous_dumpsys)
        self.assertFalse(res_bad["pass"])
        self.assertEqual(
            res_bad["disallowed"],
            ["android.permission.CAMERA", "android.permission.READ_EXTERNAL_STORAGE"],
        )

        missing_vibrate = """
    requested permissions:
      android.permission.INTERNET
    install permissions:
      android.permission.INTERNET: granted=true
"""
        res_missing = smoke.audit_permissions(missing_vibrate)
        self.assertFalse(res_missing["pass"])
        self.assertFalse(res_missing["required_present"])

    def test_build_realistic_export_payload_v2_matches_backup_schema(self) -> None:
        payload = smoke.build_realistic_export_payload_v2("2026-12-30")
        # Must be cleanly JSON-serializable
        encoded = json.dumps(payload)
        decoded = json.loads(encoded)

        self.assertEqual(decoded["app"], "nurmathurat-ceria")
        self.assertEqual(decoded["schemaVersion"], 2)
        self.assertIsInstance(decoded["exportedAt"], str)

        prefs = decoded["preferences"]
        self.assertEqual(prefs["schemaVersion"], 2)
        self.assertEqual(prefs["translationLanguageMode"], "ar-en")
        self.assertEqual(prefs["themeMode"], "dark")
        self.assertTrue(prefs["showRumi"])
        self.assertTrue(prefs["wakeLockEnabled"])

        self.assertEqual(len(decoded["sessions"]), 2)
        for sess in decoded["sessions"]:
            self.assertIsInstance(sess["id"], str)
            self.assertIsInstance(sess["dateKey"], str)
            self.assertIn(sess["slot"], ("subuh", "asar"))
            self.assertIn(sess["activeMode"], ("sughra", "kubra"))
            self.assertIsInstance(sess["items"], dict)

        self.assertEqual(len(decoded["streaks"]), 3)
        for streak in decoded["streaks"]:
            self.assertIsInstance(streak["dateKey"], str)
            self.assertIsInstance(streak["subuhCompleted"], bool)
            self.assertIsInstance(streak["asarCompleted"], bool)

        self.assertEqual(len(decoded["badges"]), 2)
        for badge in decoded["badges"]:
            self.assertIsInstance(badge["badgeId"], str)
            self.assertIsInstance(badge["unlockedAt"], str)

    def test_is_system_anr_dialog_detection(self) -> None:
        anr_xml = """<?xml version='1.0' encoding='UTF-8' standalone='yes' ?>
<hierarchy rotation="0">
  <node index="0" text="Pixel Launcher isn't responding" resource-id="android:id/alertTitle"
        class="android.widget.TextView" package="android" content-desc="" clickable="false"
        bounds="[100,900][980,980]" />
  <node index="1" text="Close app" resource-id="android:id/aerr_close"
        class="android.widget.Button" package="android" content-desc="" clickable="true"
        bounds="[100,1020][980,1140]" />
</hierarchy>
"""
        anr_nodes = smoke.parse_ui_nodes(anr_xml)
        self.assertTrue(smoke.is_system_anr_dialog(anr_nodes))

        app_nodes = smoke.parse_ui_nodes(SAMPLE_XML)
        self.assertFalse(smoke.is_system_anr_dialog(app_nodes))

    def test_find_node_excludes_webview_root(self) -> None:
        webview_xml = """<?xml version='1.0' encoding='UTF-8' standalone='yes' ?>
<hierarchy rotation="0">
  <node index="0" text="NurMathurat Ceria — Al-Mathurat Tracker" resource-id=""
        class="android.webkit.WebView" package="io.github.abdulaizat.almathurat"
        content-desc="" clickable="false" bounds="[0,0][1080,2400]">
    <node index="0" text="NurMathurat Ceria" resource-id=""
          class="android.widget.TextView" package="io.github.abdulaizat.almathurat"
          content-desc="" clickable="false" bounds="[183,199][1042,262]" />
  </node>
</hierarchy>
"""
        nodes = smoke.parse_ui_nodes(webview_xml)
        header = smoke.find_node(
            nodes,
            text_contains="NurMathurat Ceria",
            exclude_cls="android.webkit.WebView",
        )
        self.assertIsNotNone(header)
        assert header is not None
        self.assertEqual(header["class"], "android.widget.TextView")
        self.assertEqual(header["bounds"], (183, 199, 1042, 262))
        insets = smoke.check_edge_to_edge_insets(header["bounds"], status_bar_height=128)
        self.assertTrue(insets["pass"])
        self.assertEqual(insets["top_clearance_px"], 71)

    def test_parse_foreground_activity_prefers_top_resumed_and_last_top_line(self) -> None:
        activities_out = """
  * Task{1234 #1 type=home}
    mResumedActivity: ActivityRecord{aaa u0 com.google.android.apps.nexuslauncher/.NexusLauncherActivity t1}
  topResumedActivity=ActivityRecord{bbb u0 io.github.abdulaizat.almathurat/.MainActivity t9}
"""
        res = smoke.parse_foreground_activity(activities_out, "")
        self.assertEqual(res["package"], "io.github.abdulaizat.almathurat")
        self.assertEqual(res["component"], "io.github.abdulaizat.almathurat/.MainActivity")
        self.assertEqual(res["source"], "activities")

        top_out = """
TASK 1:
  ACTIVITY com.google.android.apps.nexuslauncher/.NexusLauncherActivity 1111 pid=100
TASK 9:
  ACTIVITY com.android.intentresolver/.ChooserActivity 2222 pid=200
"""
        res2 = smoke.parse_foreground_activity("", top_out)
        self.assertEqual(res2["package"], "com.android.intentresolver")
        self.assertEqual(res2["component"], "com.android.intentresolver/.ChooserActivity")
        self.assertEqual(res2["source"], "top_last")

    def test_find_node_respects_viewport_min_y_and_max_y(self) -> None:
        clipped_xml = """<?xml version='1.0' encoding='UTF-8' standalone='yes' ?>
<hierarchy rotation="0">
  <node index="0" text="Import JSON" resource-id="" class="android.widget.Button"
        package="io.github.abdulaizat.almathurat" content-desc="" clickable="true"
        bounds="[459,2265][784,2394]" />
</hierarchy>
"""
        nodes = smoke.parse_ui_nodes(clipped_xml)
        self.assertIsNotNone(smoke.find_node(nodes, text_contains="Import JSON"))
        self.assertIsNone(
            smoke.find_node(nodes, text_contains="Import JSON", min_y=340, max_y=2180)
        )


if __name__ == "__main__":
    unittest.main()
