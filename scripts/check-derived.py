"""Independent oracle from provider responses, never from the UI snapshot."""
import json
import sys
from decimal import Decimal as D, ROUND_HALF_UP, getcontext
from pathlib import Path

getcontext().prec = 100
folder = Path(__file__).resolve().parents[1] / 'data/trade-20261230'
codes = dict(zip('CN US JP DE SG KR VN IN'.split(), 'CHN USA JPN DEU SGP KOR VNM IND'.split()))
years = range(1986, 2025)
oracle = {}
for country, iso in codes.items():
    values = {}
    for flow in ('EXP', 'IMP'):
        head, rows = json.loads((folder / (flow + iso + '.json')).read_bytes(), parse_float=D)
        assert head['sourceid'] == '2' and head['lastupdated'] == '2026-12-16'
        for r in rows:
            year = int(r['date'])
            if year not in years:
                continue
            assert r['countryiso3code'] == iso and r['indicator']['id'] == 'NE.' + flow + '.GNFS.CD'
            assert (flow, year) not in values and r['value'] is not None
            values[flow, year] = D(r['value'])
    assert len(values) == 78
    for year in years:
        for kind, flow in [('balance', 'EXP'), ('exportYoY', 'EXP'), ('importYoY', 'IMP')]:
            key = f'{country}/{year}/{kind}'
            current = values[flow, year]
            if kind == 'balance':
                other = values['IMP', year]
                n, d = current - other, D(1)
            elif year == 1986:
                oracle[key] = None
                continue
            else:
                other = values[flow, year - 1]
                assert other > 0
                n, d = (current - other) * 100, other
            rounded = (n / d).quantize(D('.01'), rounding=ROUND_HALF_UP)
            oracle[key] = (n, d, str(rounded if rounded else abs(rounded)), current, other)

assert len(oracle) == 936 and sum(v is None for v in oracle.values()) == 16
if __name__ == '__main__':
    actual = json.load(sys.stdin)
    assert len(actual) == len(oracle)
    for r in actual:
        key = '/'.join((r['country'], r['year'], r['kind']))
        expected = oracle.pop(key)
        if expected is None:
            assert r['status'] == 'noPreviousYear' and 'exact' not in r, key
            continue
        n, d, display, a, b = expected
        assert r['status'] == 'calculated' and r['display'] == display, key
        top, bottom = D(r['exact']['numerator']), D(r['exact']['denominator'])
        assert bottom > 0 and top * d == bottom * n, key
        assert [D(i['value']) for i in r['inputs']] == [a,b], key
        if r['kind'] == 'balance':
            assert r['direction'] == ('surplus' if n > 0 else 'deficit' if n < 0 else 'balanced'), key
    assert not oracle
    print('Decimal verified: 312 balances, 608 YoY rates, 16 unavailable first years.')
