#!/usr/bin/env python3
"""NVIDIA Agentic Variation Operators (AVO) harness module (point 22).

An AVO layer holds named variation operators that transform a population of agent
solution candidates, plus a fitness function. Operators are deterministic and cheap.
"""
import random

OPERATORS = {}


def operator(name):
    def deco(fn):
        OPERATORS[name] = fn
        return fn
    return deco


@operator("recombine")
def recombine(a, b):
    """Merge complementary hunks: take the head of a, tail of b."""
    return (a[: max(1, len(a) // 2)] + b[len(b) // 2:])


@operator("mutate")
def mutate(a):
    """Apply one small local edit (rotate one element)."""
    if len(a) < 2:
        return a
    return a[1:] + a[:1]


@operator("crossover")
def crossover(a, b):
    return tuple(x for x in (a[i] if i % 2 == 0 else b[i] for i in range(min(len(a), len(b)))))


def generate(population, n=2, rng=None):
    rng = rng or random.Random(0)
    names = sorted(OPERATORS)
    out = []
    for i in range(n):
        op = names[i % len(names)]
        if op == "mutate":
            cand = OPERATORS[op](population[0])
        else:
            a = population[i % len(population)]
            b = population[(i + 1) % len(population)]
            cand = OPERATORS[op](a, b)
        out.append({"op": op, "candidate": cand})
    return out


def selftest():
    base = [("a", 1), ("b", 2), ("c", 3), ("d", 4)]
    cands = generate([base, base[::-1]], n=3)
    assert len(cands) == 3
    for c in cands:
        assert c["op"] in OPERATORS
    assert mutate(base)[0] == ("b", 2)
    print("AVO selftest OK operators=%s" % ",".join(sorted(OPERATORS)))
    return 0


if __name__ == "__main__":
    import sys
    sys.exit(selftest())
