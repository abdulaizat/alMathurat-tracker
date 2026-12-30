# NVIDIA Agentic Variation Operators (AVO) — Harness Architecture (point 22)

Reference: NVIDIA AVO (agentic variation operators for long-horizon autonomous agents).

## Architecture

- **Operator library** (`scripts/avo/avo.py`): named variation operators that transform a
  population of agent candidates. Current operators: `recombine`, `mutate`, `crossover`.
- **Population**: candidate solution steps / patches. Each candidate is immutable and cheap.
- **Fitness**: the harness score (`scripts/score_octa_harness.sh`) and test exit codes.
- **Selection loop**: `originate -> vary (AVO operator) -> evaluate (fitness) -> keep best`.

## Operators

| Name | Purpose |
| --- | --- |
| `recombine` | Merge complementary halves of two candidates. |
| `mutate` | Apply one small local edit to a candidate. |
| `crossover` | Interleave two candidates element by element. |

## Integration

- Runs inside the RSI loop (`scripts/rsi_loop.py`) to propose harness improvements.
- A candidate is deployed only when fitness does not regress; losers are discarded.
- All candidates are deterministic so results are reproducible.
