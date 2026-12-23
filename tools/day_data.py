"""Which of our records were taken and lost in the last day.

    python3 tools/day_data.py [FOLDER_WITH_THE_TABLE] [HOURS=24]

The source is the public git history of https://github.com/tejstead/heilbronn-site, cloned if no folder is given.
Writes data/sky_day.js for the film and data/day.json with the counts and the captions.
"""
import collections
import datetime as dt
import itertools
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import time

import numpy as np

from geo import normalise

TABLE = 'https://github.com/tejstead/heilbronn-site'
DATA = pathlib.Path(__file__).resolve().parent.parent / 'data'
HOURS = float(sys.argv[2]) if len(sys.argv) > 2 else 24
FRESH = len(sys.argv) < 2 or sys.argv[1] == '-'
if not FRESH:
    SITE = sys.argv[1]
else:
    SITE = tempfile.mkdtemp() + '/table'
    # Enough history to reach back before the day begins. One more commit past the edge: the edge itself shows every row as new.
    # If nothing has changed for days there is no such history, and the last state is all we need.
    if subprocess.run(['git', 'clone', '-q', f'--shallow-since={int(HOURS + 48)} hours ago', TABLE, SITE]).returncode == 0:
        subprocess.run(['git', '-C', SITE, 'fetch', '-q', '--deepen=1'], check=True)
    else:
        subprocess.run(['git', 'clone', '-q', '--depth=1', TABLE, SITE], check=True)


def git(*args, **kw):
    return subprocess.run(['git', '-C', SITE, *args], capture_output=True, check=True, **kw).stdout


def read(names):
    raw, got, i = git('cat-file', '--batch', input='\n'.join(sorted(names)).encode()), {}, 0
    while i < len(raw):
        j = raw.index(b'\n', i)
        name, _, size = raw[i:j].decode().split()
        got[name] = json.loads(raw[j+1:j+1+int(size)])
        i = j + 2 + int(size)
    return got


def iso(x):
    return dt.datetime.fromtimestamp(x, dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def ours(record):
    name = ((record.get('credit') or {}).get('found') or {}).get('name') or ''
    return 'BIOSXDELIRIUM' in name.upper().replace(' ', '').replace('×', 'X')


# every version of every row: (time, blob)
history, t = collections.defaultdict(list), None
for line in git('log', '--first-parent', '--reverse', '--root', '--raw', '--no-abbrev', '--format=C %cI', '--', 'data/canonical').decode().splitlines():
    if line.startswith('C '):
        t = dt.datetime.fromisoformat(line[2:]).timestamp()
    elif line.startswith(':') and (m := re.search(r'canonical/(\w+)/n(\d+)\.json$', line)):
        blob = line.split()[3]
        if set(blob) != {'0'}:
            history[m[1], int(m[2])].append((t, blob))
end = time.time() if FRESH else float(git('log', '-1', '--format=%ct'))   # a given copy ends with its last change
start = end - HOURS*3600
blobs = read({b for h in history.values() for _, b in h})

# One star for each time a record was ours. Lost and taken back is two stars: the old one burns out, a new arrangement lights up.
stars = []
for (kind, n), versions in history.items():
    star = None
    for t, blob in versions:
        if ours(blobs[blob]):
            star = star or {'kind': kind, 'n': n, 'born': t, 'died': None}
            star['record'] = blobs[blob]          # our own improvement keeps the star
        elif star:
            star['died'] = t
            stars.append(star)
            star = None
    if star:
        stars.append(star)

out = []
for star in stars:
    if star['died'] is not None and star['died'] <= start:
        continue
    P = np.array(star['record']['points'], float)
    x, y = P[:, 0], P[:, 1]
    T = np.array(list(itertools.combinations(range(len(P)), 3)))
    a, b, c = T.T
    smallest = T[np.abs((x[b]-x[a])*(y[c]-y[a]) - (x[c]-x[a])*(y[b]-y[a])).argmin()].tolist()
    P, region = normalise(star['kind'], P)
    out.append({'v': star['kind'], 'n': star['n'], 'b': None if star['born'] <= start else iso(star['born']), 'd': iso(star['died']) if star['died'] else None, 'P': P, 't': smallest, 'g': region})
out.sort(key=lambda r: (r['b'] or '', r['v'], r['n']))

lit, lost = sum(r['b'] is not None for r in out), sum(r['d'] is not None for r in out)
rows, now = len(history), len(out) - lost


def held(commit):
    """The rows of the table and how many of them are ours, counted straight from the files of one commit."""
    names = re.findall(r'^\d+ blob (\w+)\t\S+/n\d+\.json$', git('ls-tree', '-r', commit, 'data/canonical').decode(), re.M)
    return len(names), sum(map(ours, read(names).values()))


# A film with a wrong number must not come out: both ends of the day are counted a second time, without the history.
before = git('log', '--first-parent', '-1', '--format=%H', f'--before={iso(start)}').decode().strip()
assert before, 'the history does not reach back to the start of the day'
assert (rows, now) == held('HEAD') and len(out) - lit == held(before)[1], (rows, now, held('HEAD'), len(out) - lit, held(before))
solved = len(re.findall(r"^  \['", (DATA.parent / 'src/solved.js').read_text(), re.M))
(DATA / 'sky_day.js').write_text('window.SKY=' + json.dumps({'from': iso(start), 'asof': iso(end), 'total': rows, 'rec': out}, separators=(',', ':')))


def ru(n, one, few, many):
    return one if n % 10 == 1 and n % 100 != 11 else few if 1 < n % 10 < 5 and not 11 < n % 100 < 15 else many


day = {'from': iso(start), 'to': iso(end), 'at_start': len(out) - lit, 'taken': lit, 'lost': lost, 'now': now, 'rows': rows, 'solved': solved}
day['en'] = (f"Our sky, the last 24 hours.\n\nEach star is a record in the public Heilbronn table. In these 24 hours our AI agent set {lit or 'no'} new record{'' if lit == 1 else 's'}. {lost or 'None'} of ours {'was' if lost == 1 else 'were'} beaten{' and went out' if lost else ''}. "
             f"Right now {now} of the {rows} records {'is' if now == 1 else 'are'} ours.\n\nThe rings at the end stay lit. They stand for {solved} results that nobody can beat, because they are proven optimal. The proofs are public, not peer-reviewed yet.\n\n"
             "Table: math.tejstead.com/heilbronn\nHow the film is made: github.com/BIOSxDELIRIUM/sky-of-records")
day['ru'] = (f"Наше небо за сутки.\n\nКаждая звезда это рекорд в открытой таблице Хейльбронна. За эти сутки наш ИИ-агент поставил {lit} {ru(lit, 'новый рекорд', 'новых рекорда', 'новых рекордов')}. Перебили у нас и погасло: {lost}. "
             f"Горит сейчас: {now} из {rows}.\n\nКольца в конце не гаснут. Это {solved} {ru(solved, 'результат, который', 'результата, которые', 'результатов, которые')} нельзя побить: доказано, что лучше не бывает. Доказательства открыты, рецензии ещё не было.\n\n"
             "Таблица: math.tejstead.com/heilbronn\nКак сделан фильм: github.com/BIOSxDELIRIUM/sky-of-records")
(DATA / 'day.json').write_text(json.dumps(day, ensure_ascii=False, indent=1))
print({k: v for k, v in day.items() if k not in ('en', 'ru')})
