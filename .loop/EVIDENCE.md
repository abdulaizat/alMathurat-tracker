# EVIDENCE — Round 1

| AC | command | exit | status | output path |
| --- | --- | --- | --- | --- |
| AC-1 | `python3 scripts/loop/loop_core.py selftest` | 0 | PASS | .loop/out/test_ac1.log |
| AC-1 | `python3 scripts/loop/loop_core.py stack --cli antigravity --tier E0` | 0 | PASS | .loop/out/test_ac1.log |
| AC-1 | `python3 scripts/loop/loop_core.py stack --cli antigravity --tier E3` | 0 | PASS | .loop/out/test_ac1.log |
| AC-1 | `grep -n "Gemini 4 Neon" scripts/loop/loop_core.py scripts/gate_antigravity_agents.py scripts/score_octa_harness.sh .agents/agents/STACK.md docs/harness/LOOP.md docs/harness/REQUIREMENTS.md docs/harness/DESIGNS.md docs/harness/PROOFS_OF_CONCEPT.md docs/harness/HARNESS_PLAN_28.md` (only rejection check in gate_antigravity_agents.py) | 0 | PASS | .loop/out/test_ac1.log |
| AC-2 | `python3 scripts/gate_antigravity_agents.py --selftest` | 0 | PASS | .loop/out/test_ac2.log |
| AC-2 | `python3 scripts/gate_octa_cli_agents.py` | 0 | PASS | .loop/out/test_ac2.log |
| AC-2 | `head -n 10 .agents/agents/*.md` (8 unprefixed roles, `model: inherit`, `explore` aligned) | 0 | PASS | .loop/out/test_ac2.log |
| AC-3 | `python3 scripts/verify_agy_transcript.py --selftest` | 0 | PASS | .loop/out/test_ac3.log |
| AC-3 | `python3 scripts/verify_agy_transcript.py` (SKIP: no transcript.jsonl under ~/.gemini/antigravity*) | 0 | PASS | .loop/out/test_ac3.log |
| AC-4 | `python3 scripts/einstein_workflow.py phases \| wc -l` (9 phases) | 0 | PASS | .loop/out/test_ac4.log |
| AC-4 | `bash scripts/restore_from_ledger.sh --id nonexistent_probe --file scripts/does_not_exist.txt` (expected non-zero) | 1 | PASS | .loop/out/test_ac4.log |
| AC-4 | `python3 scripts/mailbox.py send --from t1 --to t2 --body ok && python3 scripts/mailbox.py recv --to t2` | 0 | PASS | .loop/out/test_ac4.log |
| AC-4 | `bash -n scripts/auto_commit_push.sh scripts/restore_from_ledger.sh scripts/check_arch_staleness.sh scripts/backup_ledger.sh` | 0 | PASS | .loop/out/test_ac4.log |
| AC-5 | `python3 scripts/rsi_loop.py --dry-run --max-iter 1` (`RSI IMPROVED iterations=1`) | 0 | PASS | .loop/out/test_ac5.log |
| AC-6 | `python3 scripts/harness_grounding.py` (`GROUNDING PASS REQ=28 DES=28 POC=28 TASKLIST=28`) | 0 | PASS | .loop/out/test_ac6.log |
| AC-6 | `grep -n "ave/avo.py" docs/harness/DESIGNS.md` (expected 0 matches) | 1 | PASS | .loop/out/test_ac6.log |
| AC-7 | `bash scripts/check_arch_staleness.sh --selftest` | 0 | PASS | .loop/out/test_ac7.log |
| AC-7 | `time bash scripts/check_arch_staleness.sh --phase pre` (0.125s < 1s) | 0 | PASS | .loop/out/test_ac7.log |
| AC-7 | `time bash scripts/check_arch_staleness.sh --phase post` (0.165s < 1s) | 0 | PASS | .loop/out/test_ac7.log |
| AC-8 | `bash scripts/score_octa_harness.sh` (`SCORE 28/28`) | 0 | PASS | .loop/out/test_ac8.log |
| AC-8 | `bash scripts/verify_octa_harness.sh` (`VERIFY PASS failures=0`) | 0 | PASS | .loop/out/test_ac8.log |
| AC-8 | `bash scripts/sync_context_mirror.sh && wc -l CLAUDE.md AGENTS.md GEMINI.md` (104 lines each, identical) | 0 | PASS | .loop/out/test_ac8.log |
| AC-8 | `python3 scripts/check_phase_gate.py .loop/PHASE_GATE.md && python3 scripts/check_handoff.py .loop/ledger/PLAN.md && python3 scripts/check_handoff.py .loop/ledger/TASKLIST.md` | 0 | PASS | .loop/out/test_ac8.log |

## trace_check.py

```
$ python3 scripts/loop/trace_check.py .loop/SPEC.md .loop/EVIDENCE.md 8df554e5d6843f379c0a476504e9620862668f30 e3f9e7b1943293dd14e2fe0b7d4d74074fe7fde8
TRACE-CHECK PASS: 8/8 AC covered
EXIT=0
```
