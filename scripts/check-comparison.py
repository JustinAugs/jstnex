"""Rebuild ordered comparisons from the original World Bank responses."""
import json
import runpy
import sys
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
from itertools import permutations
from pathlib import Path

raw = runpy.run_path(str(Path(__file__).with_name("check-derived.py")))
oracle = raw["oracle"]
expected = {(a,b,str(y),k) for a,b in permutations(raw["codes"],2)
            for y in raw["years"] for k in ("balance","exportYoY","importYoY")}
valid = missing = double_round = 0
cent = Decimal("0.01")
for row in json.load(sys.stdin):
    a,b,y,k = key = tuple(row["key"])
    expected.remove(key)
    left, right = (oracle[f"{c}/{y}/{k}"] for c in (a,b))
    if left is None or right is None:
        assert row["status"] == "unavailable" and "exact" not in row, key
        missing += 1
        continue
    diff = Fraction(left[0])/Fraction(left[1]) - Fraction(right[0])/Fraction(right[1])
    exact = row["exact"]
    assert int(exact["denominator"]) > 0
    assert Fraction(int(exact["numerator"]), int(exact["denominator"])) == diff, key
    value = (Decimal(diff.numerator)/Decimal(diff.denominator)).quantize(cent, rounding=ROUND_HALF_UP)
    assert row["display"] == str(value if value else abs(value)), key
    assert row["direction"] == ("higher" if diff>0 else "lower" if diff<0 else "equal"), key
    double_round += value != Decimal(left[2])-Decimal(right[2])
    valid += 1
assert not expected and (valid,missing)==(6440,112) and double_round > 0
print(f"Verified {valid} directed differences, {missing} unavailable, {double_round} differ from subtraction after rounding.")
