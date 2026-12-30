#!/usr/bin/env python3
"""Parallel-agent mailbox in .loop/mailbox/.

Usage:
  mailbox.py send --from A --to B --body "text"
  mailbox.py list
  mailbox.py recv --to B
"""
import argparse, json, os, sys, time, uuid

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BOX = os.path.join(ROOT, ".loop", "mailbox")


def send(frm, to, body):
    os.makedirs(BOX, exist_ok=True)
    mid = "%d-%s" % (int(time.time() * 1000), uuid.uuid4().hex[:6])
    msg = {"id": mid, "from": frm, "to": to, "body": body, "ts": time.time()}
    with open(os.path.join(BOX, mid + ".json"), "w", encoding="utf-8") as f:
        json.dump(msg, f)
    print("SENT " + mid)


def list_msgs():
    os.makedirs(BOX, exist_ok=True)
    for n in sorted(os.listdir(BOX)):
        if not n.endswith(".json"):
            continue
        p = os.path.join(BOX, n)
        try:
            with open(p, encoding="utf-8") as f:
                print(f.read().strip())
        except FileNotFoundError:
            continue


def recv(to):
    os.makedirs(BOX, exist_ok=True)
    got = []
    for n in sorted(os.listdir(BOX)):
        if not n.endswith(".json"):
            continue
        p = os.path.join(BOX, n)
        try:
            with open(p, encoding="utf-8") as f:
                m = json.load(f)
        except FileNotFoundError:
            continue
        if m.get("to") == to:
            try:
                os.remove(p)
            except FileNotFoundError:
                continue
            got.append(m)
    print(json.dumps(got))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("send"); s.add_argument("--from", dest="frm", required=True)
    s.add_argument("--to", required=True); s.add_argument("--body", required=True)
    sub.add_parser("list")
    r = sub.add_parser("recv"); r.add_argument("--to", required=True)
    a = ap.parse_args()
    if a.cmd == "send":
        send(a.frm, a.to, a.body)
    elif a.cmd == "list":
        list_msgs()
    elif a.cmd == "recv":
        recv(a.to)


if __name__ == "__main__":
    main()
