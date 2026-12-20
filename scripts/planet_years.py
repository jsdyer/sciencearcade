"""Compare independent planet year references. Do not persist provider data or errors."""
from datetime import datetime, timezone
from hashlib import sha256
import json
import math
import os
from pathlib import Path
import re
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parents[1]
KEY = 'SOLAR_SYSTEM_API_KEY'
URL = ('https://api.le-systeme-solaire.net/rest/bodies/'
       '?data=englishName,isPlanet,sideralOrbit&filter%5B%5D=isPlanet,eq,true')
MAX_BYTES = 256_000
UTC = '%Y-%m-%dT%H:%M:%SZ'
STATES = {'ok', 'missing', 'rejected', 'quota', 'upstream', 'invalid'}
TOLERANCE = 0.001


def require(value):
    if not value:
        raise ValueError('Invalid planet check')


def valid_period(value):
    return type(value) in (int, float) and math.isfinite(value) and 0 < value < 1_000_000


def reference(folder):
    raw = (folder/'periods.json').read_bytes()
    data = json.loads(raw)
    years = data['periodYears']
    require(isinstance(years, dict) and 'Earth' in years and len(years) >= 2)
    require(all(re.fullmatch('[A-Z][a-z]{1,30}', n) and valid_period(v) for n,v in years.items()))
    return years, sha256(raw).hexdigest()


def compare(years, doc):
    # A malformed filter may return every body. Check isPlanet locally as well.
    rows = doc['bodies']
    require(isinstance(rows, list) and 0 < len(rows) <= 2000)
    periods = {}
    for row in rows:
        require(isinstance(row, dict) and type(row.get('isPlanet')) is bool)
        if not row['isPlanet']:
            continue
        name = row['englishName']
        if name not in years:
            continue
        days = row['sideralOrbit']
        require(name not in periods and valid_period(days))
        periods[name] = days
    require(periods.keys() == years.keys())
    matches = {}
    for name, year in years.items():
        delta = abs(periods[name] / (year * 365.25) - 1)
        # Large differences can indicate a unit, mapping or schema change.
        require(delta <= 0.05)
        matches[name] = delta <= TOLERANCE
    return matches


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def request(key):
    req = Request(URL, headers={'Authorization': 'Bearer ' + key, 'Accept': 'application/json',
                                'User-Agent': 'CoolCode-ScienceArcade/1.0 (+https://coolcode.ca/sciencearcade/)'})
    with build_opener(NoRedirect()).open(req, timeout=25) as response:
        require(response.status == 200)
        raw = response.read(MAX_BYTES + 1)
    require(0 < len(raw) <= MAX_BYTES)
    return json.loads(raw)


def validate(doc, years, edition):
    require(set(doc) == {'status', 'checkedAt', 'lastSuccessAt', 'edition', 'matches'})
    status = doc['status']
    require(status in STATES and doc['edition'] == edition)
    checked = datetime.strptime(doc['checkedAt'], UTC)
    last = doc['lastSuccessAt']
    require((status == 'ok') == (last == doc['checkedAt']))
    if last is None:
        require(doc['matches'] is None)
    else:
        require(datetime.strptime(last, UTC) <= checked)
        require(doc['matches'].keys() == years.keys())
        require(all(type(v) is bool for v in doc['matches'].values()))
    return checked


def collect(years, edition, previous, now, key, get=request):
    at = now.astimezone(timezone.utc).strftime(UTC)
    if previous is not None:
        require(validate(previous, years, edition) < datetime.strptime(at, UTC))
    last = previous and previous['lastSuccessAt']
    matches = previous and previous['matches']
    status = 'missing'
    if key:
        try:
            matches = compare(years, get(key))
            status, last = 'ok', at
        except HTTPError as exc:
            status = {401: 'rejected', 403: 'rejected', 429: 'quota'}.get(
                exc.code, 'upstream' if exc.code >= 500 else 'invalid')
        except (URLError, TimeoutError, OSError):
            status = 'upstream'
        except Exception:
            # Never echo provider response bodies, auth headers or tracebacks.
            status = 'invalid'
    doc = dict(status=status, checkedAt=at, lastSuccessAt=last, edition=edition, matches=matches)
    validate(doc, years, edition)
    return doc


def read(folder):
    years, edition = reference(folder)
    file = folder/'check.json'
    previous = json.loads(file.read_bytes()) if file.exists() else None
    if previous is not None:
        validate(previous, years, edition)
    return years, edition, previous


def health(stage):
    folder = stage/'planet-years'
    _, edition, doc = read(folder)
    if not doc:
        doc = dict(status='pending', checkedAt=None, lastSuccessAt=None, edition=edition, matches=None)
        (folder/'check.json').write_text(json.dumps(doc)+'\n')
    row = {name: doc[name] for name in ('status','checkedAt','lastSuccessAt')}
    (stage/'api-health.json').write_text(json.dumps([dict(key=KEY, **row)])+'\n')


def refresh():
    folder = ROOT/'web/planet-years'
    doc = collect(*read(folder), datetime.now(timezone.utc), os.getenv(KEY, '').strip())
    tmp = folder/'check.tmp'
    tmp.write_text(json.dumps(doc, indent=2)+'\n')
    tmp.replace(folder/'check.json')
    status = doc['status']
    mismatch = status == 'ok' and not all(doc['matches'].values())
    print('Planet year check', status, '· review differences' if mismatch else '')
    if status != 'ok' or mismatch:
        if os.getenv('GITHUB_OUTPUT'):
            with open(os.environ['GITHUB_OUTPUT'], 'a') as fp:
                print('failed=true', file=fp)
        else:
            raise SystemExit(1)


if __name__ == '__main__':
    refresh()
